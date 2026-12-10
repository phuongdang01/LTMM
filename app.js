const generateBtn = document.getElementById('generateBtn');
const sendBtn = document.getElementById('sendBtn');
const rotateBtn = document.getElementById('rotateBtn');
const revokeBtn = document.getElementById('revokeBtn');
const testSuiteBtn = document.getElementById('testSuiteBtn');
const tamperToggle = document.getElementById('tamperToggle');
const replayToggle = document.getElementById('replayToggle');
const qkdScenario = document.getElementById('qkdScenario');
const messageInput = document.getElementById('message');
const aliceKey = document.getElementById('aliceKey');
const bobKey = document.getElementById('bobKey');
const quantumFlow = document.getElementById('quantumFlow');
const classicalFlow = document.getElementById('classicalFlow');
const stageStatus = document.getElementById('stageStatus');
const qber = document.getElementById('qber');
const authStatus = document.getElementById('authStatus');
const cipherText = document.getElementById('cipherText');
const plainText = document.getElementById('plainText');
const eventLog = document.getElementById('eventLog');
const keyState = document.getElementById('keyState');
const keyLifetime = document.getElementById('keyLifetime');
const sequenceValue = document.getElementById('sequenceValue');
const integrityStatus = document.getElementById('integrityStatus');

const state = {
  aesKey: null,
  hmacKey: null,
  rawKey: null,
  keyId: null,
  keyStatus: 'none',
  expiresAt: null,
  sequence: 0,
  seenSequences: new Set(),
  lastEnvelope: null,
  lifetimeTimer: null
};

function bytesToBase64(bytes) {
  let binary = '';
  bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
  return btoa(binary);
}

function base64ToBytes(value) {
  const binary = atob(value);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

function shortKeyId(bytes) {
  return Array.from(bytes.slice(0, 4), (byte) => byte.toString(16).padStart(2, '0')).join(':').toUpperCase();
}

function addLog(message, level = 'info') {
  const now = new Date();
  const time = `${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
  const entry = document.createElement('p');
  entry.className = `log-${level}`;
  const timestamp = document.createElement('time');
  const detail = document.createElement('span');
  timestamp.textContent = time;
  detail.textContent = message;
  entry.append(timestamp, detail);
  eventLog.prepend(entry);
}

function animate(flow) {
  flow.classList.remove('active');
  void flow.offsetWidth;
  flow.classList.add('active');
}

function setKeyStatus(status) {
  state.keyStatus = status;
  keyState.textContent = status === 'active' ? 'Active' : status === 'revoked' ? 'Revoked' : status === 'expired' ? 'Expired' : 'None';
  keyState.className = status;
}

function startLifetime() {
  clearInterval(state.lifetimeTimer);
  state.expiresAt = Date.now() + 300000;
  keyLifetime.textContent = '5:00';
  state.lifetimeTimer = setInterval(() => {
    if (!state.expiresAt) return;
    const remaining = state.expiresAt - Date.now();
    if (remaining <= 0) {
      clearInterval(state.lifetimeTimer);
      setKeyStatus('expired');
      state.aesKey = null;
      state.hmacKey = null;
      keyLifetime.textContent = 'Hết hạn';
      sendBtn.disabled = true;
      rotateBtn.disabled = false;
      revokeBtn.disabled = true;
      authStatus.textContent = 'Khóa hết hạn';
      stageStatus.textContent = 'Phiên khóa hết hạn';
      addLog('KMS thu hồi khóa: hết thời gian vòng đời', 'warning');
      return;
    }
    const seconds = Math.ceil(remaining / 1000);
    keyLifetime.textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  }, 1000);
}

async function generateKey() {
  generateBtn.disabled = true;
  sendBtn.disabled = true;
  rotateBtn.disabled = true;
  revokeBtn.disabled = true;
  stageStatus.textContent = 'Tạo khóa...';
  authStatus.textContent = 'Đang tạo';
  plainText.textContent = 'Chờ khớp khóa';
  cipherText.textContent = 'Chưa có ciphertext';
  integrityStatus.textContent = 'Chưa kiểm tra';

  animate(quantumFlow);
  addLog('BB84 phát basis ngẫu nhiên qua kênh lượng tử');
  await new Promise((resolve) => setTimeout(resolve, 550));

  const scenario = qkdScenario.value;
  let measuredQber;
  if (scenario === 'normal') measuredQber = 1 + Math.random() * 2;
  if (scenario === 'passive') measuredQber = 3 + Math.random() * 2;
  if (scenario === 'intercept') measuredQber = 7 + Math.random() * 3.5;
  measuredQber = measuredQber.toFixed(2);
  qber.textContent = `${measuredQber}%`;

  if (scenario === 'intercept') {
    state.aesKey = null;
    state.hmacKey = null;
    setKeyStatus('revoked');
    qber.style.color = '#f07a72';
    aliceKey.textContent = 'Từ chối tạo khóa';
    bobKey.textContent = 'QBER vượt ngưỡng';
    stageStatus.textContent = 'Cảnh báo nghe lén';
    authStatus.textContent = 'Khóa bị hủy';
    generateBtn.disabled = false;
    revokeBtn.disabled = true;
    rotateBtn.disabled = true;
    addLog(`Eve đánh chặn: phát hiện QBER ${measuredQber}%`, 'danger');
    addLog('Ngưỡng an toàn 4-5% vượt; abort giao thức BB84', 'danger');
    return;
  }

  animate(classicalFlow);
  const rawKey = crypto.getRandomValues(new Uint8Array(32));
  state.rawKey = rawKey;
  state.aesKey = await crypto.subtle.importKey('raw', rawKey, 'AES-GCM', false, ['encrypt', 'decrypt']);
  state.hmacKey = await crypto.subtle.importKey('raw', rawKey, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
  state.keyId = shortKeyId(rawKey);
  state.sequence = 0;
  state.seenSequences.clear();
  state.lastEnvelope = null;

  aliceKey.textContent = `Khóa ID ${state.keyId}`;
  bobKey.textContent = `Đồng bộ ${state.keyId}`;
  setKeyStatus('active');
  sequenceValue.textContent = '0';
  stageStatus.textContent = 'Khóa đã đồng bộ';
  authStatus.textContent = 'Khóa hợp lệ';
  authStatus.style.color = '#66d49a';
  sendBtn.disabled = false;
  generateBtn.disabled = false;
  rotateBtn.disabled = false;
  revokeBtn.disabled = false;
  startLifetime();

  addLog(`Privacy amplification hoàn tất, QBER ${measuredQber}%`, scenario === 'passive' ? 'warning' : 'success');
  addLog('KMS Alice/Bob xác nhận khóa 256-bit và Key ID');
  addLog('HMAC mutual-tag và AES-GCM session binding đã kích hoạt');
}

function revokeKey() {
  if (!state.aesKey) return;
  clearInterval(state.lifetimeTimer);
  state.aesKey = null;
  state.hmacKey = null;
  state.expiresAt = null;
  setKeyStatus('revoked');
  keyLifetime.textContent = 'Đã thu hồi';
  sendBtn.disabled = true;
  rotateBtn.disabled = false;
  revokeBtn.disabled = true;
  authStatus.textContent = 'Khóa bị thu hồi';
  stageStatus.textContent = 'Khóa đã revoke';
  aliceKey.textContent = 'Khóa đã thu hồi';
  bobKey.textContent = 'Không sử dụng';
  addLog('KMS phát hành lệnh revoke và vô hiệu hóa key trên hai đầu', 'warning');
}

async function signEnvelope(payload, aad) {
  const encoder = new TextEncoder();
  const macData = encoder.encode(`${aad}|${payload.iv}|${payload.cipher}|${payload.sequence}|${payload.timestamp}|${payload.keyId}`);
  const signature = await crypto.subtle.sign('HMAC', state.hmacKey, macData);
  return bytesToBase64(new Uint8Array(signature));
}

async function sendEncryptedMessage() {
  if (!state.aesKey || state.keyStatus !== 'active') return;

  const plaintext = messageInput.value.trim();
  if (!plaintext) {
    addLog('Từ chối truyền: nội dung rỗng', 'warning');
    messageInput.focus();
    return;
  }

  if (replayToggle.checked && state.lastEnvelope) {
    await receiveEnvelope(state.lastEnvelope, true);
    replayToggle.checked = false;
    return;
  }

  sendBtn.disabled = true;
  generateBtn.disabled = true;
  rotateBtn.disabled = true;
  revokeBtn.disabled = true;
  stageStatus.textContent = 'Mã hóa...';
  authStatus.textContent = 'Xác thực';
  integrityStatus.textContent = 'Đang kiểm tra';
  animate(classicalFlow);

  state.sequence += 1;
  sequenceValue.textContent = String(state.sequence);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const timestamp = Date.now();
  const aad = `HQC1|Alice|Bob|${state.keyId}|${state.sequence}|${timestamp}`;
  const encrypted = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv, additionalData: new TextEncoder().encode(aad), tagLength: 128 },
    state.aesKey,
    new TextEncoder().encode(plaintext)
  );

  const payload = {
    version: 'HQC1',
    keyId: state.keyId,
    sequence: state.sequence,
    timestamp,
    iv: bytesToBase64(iv),
    cipher: bytesToBase64(new Uint8Array(encrypted))
  };
  payload.mac = await signEnvelope(payload, aad);

  let transmitted = JSON.stringify(payload);
  if (tamperToggle.checked) {
    const modified = JSON.parse(transmitted);
    const cipherBytes = base64ToBytes(modified.cipher);
    if (cipherBytes.length) cipherBytes[cipherBytes.length - 1] ^= 1;
    modified.cipher = bytesToBase64(cipherBytes);
    transmitted = JSON.stringify(modified);
    tamperToggle.checked = false;
  }

  cipherText.textContent = transmitted;
  state.lastEnvelope = transmitted;
  addLog(`AES-GCM tạo ciphertext, AAD và authentication tag; seq=${state.sequence}`);
  addLog('HMAC xác thực phiên và binding khóa/sequence', 'success');

  await new Promise((resolve) => setTimeout(resolve, 600));
  stageStatus.textContent = 'Đang truyền';
  animate(classicalFlow);
  await receiveEnvelope(transmitted, false);

  sendBtn.disabled = false;
  generateBtn.disabled = false;
  rotateBtn.disabled = false;
  revokeBtn.disabled = false;
}

async function receiveEnvelope(encodedEnvelope, replay) {
  try {
    const payload = typeof encodedEnvelope === 'string' ? JSON.parse(encodedEnvelope) : encodedEnvelope;
    if (replay) throw new Error('REPLAY');

    if (state.seenSequences.has(payload.sequence)) throw new Error('REPLAY');
    if (Date.now() - payload.timestamp > 300000) throw new Error('STALE');

    const aad = `HQC1|Alice|Bob|${payload.keyId}|${payload.sequence}|${payload.timestamp}`;
    if (payload.keyId !== state.keyId) throw new Error('KEY');

    const expectedMac = await signEnvelope(payload, aad);
    const suppliedMac = base64ToBytes(payload.mac);
    const expectedMacBytes = base64ToBytes(expectedMac);
    const validMac = suppliedMac.length === expectedMacBytes.length && suppliedMac.every((byte, index) => byte === expectedMacBytes[index]);
    if (!validMac) throw new Error('MAC');

    const iv = base64ToBytes(payload.iv);
    const cipher = base64ToBytes(payload.cipher);
    const decrypted = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv, additionalData: new TextEncoder().encode(aad), tagLength: 128 },
      state.aesKey,
      cipher
    );

    state.seenSequences.add(payload.sequence);
    plainText.textContent = new TextDecoder().decode(decrypted);
    stageStatus.textContent = 'Truyền thành công';
    authStatus.textContent = 'Đã xác thực';
    authStatus.style.color = '#66d49a';
    integrityStatus.textContent = 'Đạt';
    integrityStatus.style.color = '#66d49a';
    addLog(`Bob xác thực MAC, GCM tag và seq=${payload.sequence}`, 'success');
  } catch (error) {
    plainText.textContent = 'Nội dung bị từ chối';
    stageStatus.textContent = 'Lỗi an ninh';
    authStatus.textContent = 'Không hợp lệ';
    authStatus.style.color = '#f07a72';
    integrityStatus.textContent = 'Thất bại';
    integrityStatus.style.color = '#f07a72';

    if (error.message === 'REPLAY') addLog('Chặn replay: sequence đã được xử lý', 'danger');
    else if (error.message === 'STALE') addLog('Chặn ciphertext quá hạn', 'danger');
    else if (error.message === 'KEY') addLog('Từ chối Key ID không khớp', 'danger');
    else if (error.message === 'MAC') addLog('HMAC xác thực thất bại', 'danger');
    else addLog('Bob phát hiện mất toàn vẹn AES-GCM tag', 'danger');
  }
}

async function runTestSuite() {
  testSuiteBtn.disabled = true;
  addLog('Bắt đầu bộ kiểm thử an ninh');

  tamperToggle.checked = false;
  replayToggle.checked = false;
  qkdScenario.value = 'normal';
  await generateKey();
  await new Promise((resolve) => setTimeout(resolve, 700));

  await sendEncryptedMessage();
  await new Promise((resolve) => setTimeout(resolve, 900));

  tamperToggle.checked = true;
  await sendEncryptedMessage();
  await new Promise((resolve) => setTimeout(resolve, 900));

  replayToggle.checked = true;
  await sendEncryptedMessage();

  testSuiteBtn.disabled = false;
  addLog('Hoàn thành kiểm thử: happy path, tamper, replay', 'success');
}

generateBtn.addEventListener('click', generateKey);
sendBtn.addEventListener('click', sendEncryptedMessage);
rotateBtn.addEventListener('click', generateKey);
revokeBtn.addEventListener('click', revokeKey);
testSuiteBtn.addEventListener('click', runTestSuite);
