const generateBtn = document.getElementById('generateBtn');
const sendBtn = document.getElementById('sendBtn');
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

let aesKey = null;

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

function addLog(message) {
  const now = new Date();
  const time = `${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
  const entry = document.createElement('p');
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

async function generateKey() {
  generateBtn.disabled = true;
  sendBtn.disabled = true;
  stageStatus.textContent = 'Tạo khóa...';
  authStatus.textContent = 'Đang tạo';
  plainText.textContent = 'Chờ khớp khóa';
  cipherText.textContent = 'Chưa có ciphertext';

  animate(quantumFlow);
  addLog('BB84 gửi chuỗi photon qua kênh lượng tử');
  await new Promise((resolve) => setTimeout(resolve, 550));

  const rawKey = crypto.getRandomValues(new Uint8Array(32));
  aesKey = await crypto.subtle.importKey('raw', rawKey, 'AES-GCM', false, ['encrypt', 'decrypt']);

  animate(classicalFlow);
  const measuredQber = (1 + Math.random() * 2.8).toFixed(2);
  qber.textContent = `${measuredQber}%`;
  qber.style.color = Number(measuredQber) < 4 ? '#66d49a' : '#f2bd67';

  const keyId = shortKeyId(rawKey);
  aliceKey.textContent = `Khóa ID ${keyId}`;
  bobKey.textContent = `Đồng bộ ${keyId}`;
  stageStatus.textContent = 'Khóa đã đồng bộ';
  authStatus.textContent = 'Khóa hợp lệ';
  sendBtn.disabled = false;
  generateBtn.disabled = false;
  addLog(`Privacy amplification hoàn tất, QBER ${measuredQber}%`);
  addLog('KMS Alice và Bob xác nhận cùng khóa 256-bit');
}

async function sendEncryptedMessage() {
  if (!aesKey) return;

  const plaintext = messageInput.value.trim();
  if (!plaintext) {
    addLog('Từ chối truyền: nội dung rỗng');
    messageInput.focus();
    return;
  }

  sendBtn.disabled = true;
  generateBtn.disabled = true;
  stageStatus.textContent = 'Mã hóa...';
  authStatus.textContent = 'Xác thực';
  animate(classicalFlow);

  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encoder = new TextEncoder();
  const encrypted = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    aesKey,
    encoder.encode(plaintext)
  );

  const envelope = new Uint8Array(iv.length + encrypted.byteLength);
  envelope.set(iv, 0);
  envelope.set(new Uint8Array(encrypted), iv.length);
  const encoded = bytesToBase64(envelope);
  cipherText.textContent = encoded;
  addLog('AES-GCM tạo ciphertext và authentication tag');

  await new Promise((resolve) => setTimeout(resolve, 600));
  stageStatus.textContent = 'Đang truyền';
  animate(classicalFlow);

  try {
    const received = base64ToBytes(encoded);
    const receivedIv = received.slice(0, 12);
    const receivedCipher = received.slice(12);
    const decrypted = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: receivedIv },
      aesKey,
      receivedCipher
    );

    plainText.textContent = new TextDecoder().decode(decrypted);
    stageStatus.textContent = 'Truyền thành công';
    authStatus.textContent = 'Xác thực';
    authStatus.style.color = '#66d49a';
    addLog('Bob xác thực GCM tag và giải mã thành công');
  } catch (error) {
    plainText.textContent = 'Giải mã thất bại';
    stageStatus.textContent = 'Lỗi xác thực';
    authStatus.textContent = 'Không hợp lệ';
    authStatus.style.color = '#f2bd67';
    addLog('Bob từ chối ciphertext: xác thực thất bại');
  }

  sendBtn.disabled = false;
  generateBtn.disabled = false;
}

generateBtn.addEventListener('click', generateKey);
sendBtn.addEventListener('click', sendEncryptedMessage);
