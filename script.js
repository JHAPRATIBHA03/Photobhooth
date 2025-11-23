const video = document.getElementById('videoElement');
const captureButton = document.getElementById('captureButton');
const retakeButton = document.getElementById('retakeButton');
const downloadButton = document.getElementById('downloadButton');
const photosContainer = document.getElementById('photosContainer');
const filterButtons = document.querySelectorAll('.filter-btn');
const filterPanel = document.querySelector(".filters"); // parent div for filter buttons

let photos = [];
let stream = null;
let currentFilter = "none";

// Countdown display
const countdown = document.createElement("div");
countdown.id = "countdown";
document.body.appendChild(countdown);

// ---------- Start & Stop Camera ----------
async function startCamera() {
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: true });
    video.srcObject = stream;
    video.play();
    video.style.display = "block";
  } catch (err) {
    console.error("Error accessing webcam:", err);
    alert("Please allow camera access.");
  }
}

function stopCamera() {
  if (video.srcObject) {
    video.srcObject.getTracks().forEach(track => track.stop());
    video.srcObject = null;
  }
  video.style.display = "none";
}

// ---------- Initialize ----------
startCamera();

// ---------- Filters (toggle) ----------
filterButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    filterButtons.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    video.style.filter = currentFilter;
  });
});

// ---------- Capture ----------
captureButton.addEventListener('click', () => {
  if (photos.length < 3) {
    startCountdown(takePhoto);
  }
});

// Countdown logic
function startCountdown(callback) {
  let count = 3;
  countdown.textContent = count;
  countdown.style.display = "block";

  const timer = setInterval(() => {
    count--;
    if (count > 0) {
      countdown.textContent = count;
    } else {
      clearInterval(timer);
      countdown.style.display = "none";
      callback();
    }
  }, 1000);
}

// ---------- Take Photo ----------
function takePhoto() {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");

  canvas.width = video.videoWidth || 640;
  canvas.height = video.videoHeight || 480;

  context.filter = currentFilter;
  context.drawImage(video, 0, 0, canvas.width, canvas.height);

  const imgData = canvas.toDataURL("image/png");

  if (photos.length < 3) {
    photos.push(imgData);

    // Show preview while taking photos
    const preview = document.createElement("img");
    preview.src = imgData;
    preview.style.width = "120px";
    preview.style.margin = "5px";
    preview.style.border = "2px solid #ccc";
    preview.style.borderRadius = "5px";
    photosContainer.appendChild(preview);
  }

  if (photos.length === 3) {
    stopCamera();

    // 🔴 Clear previews and hide filters
    photosContainer.innerHTML = "";
    if (filterPanel) filterPanel.style.display = "none";

    // Build vertical strip
    buildPhotoStrip(photos);

    // Hide capture button
    captureButton.style.display = "none";

    // Show retake & download
    retakeButton.style.display = "inline-block";
    downloadButton.style.display = "inline-block";
  }
}

// ---------- Retake ----------
retakeButton.addEventListener('click', () => {
  photos = [];
  photosContainer.innerHTML = "";
  captureButton.style.display = "inline-block";
  retakeButton.style.display = "none";
  downloadButton.style.display = "none";
  if (filterPanel) filterPanel.style.display = "flex"; // show filters again
  startCamera();
});

// ---------- Build Photo Strip ----------
function buildPhotoStrip(photoArray) {
  const loadedImages = [];
  let loadedCount = 0;

  photoArray.forEach((src, index) => {
    const img = new Image();
    img.src = src;
    img.onload = () => {
      loadedImages[index] = img;
      loadedCount++;
      if (loadedCount === 3) makeVerticalStrip(loadedImages);
    };
  });
}


function makeVerticalStrip(images) {
  const scale=1.2;
  const singleWidth = images[0].width;
  const singleHeight = images[0].height;
  const spacing = 20; // more space between images

  const stripWidth = singleWidth + 80;  // wider strip
  const stripHeight = (singleHeight * 3) + (spacing * 4) + 180; // extra bottom space for text

  const stripCanvas = document.createElement("canvas");
  stripCanvas.width = stripWidth;
  stripCanvas.height = stripHeight;
  const ctx = stripCanvas.getContext("2d");

  // Background color (dark blue like template)
  ctx.fillStyle = "#0a2a57";  
  ctx.fillRect(0, 0, stripCanvas.width, stripCanvas.height);

  // Draw stacked images with white border
  images.forEach((img, i) => {
    const x = 40;
    const y = spacing + i * (singleHeight + spacing);
    ctx.fillStyle = "white";
    ctx.fillRect(x - 5, y - 5, singleWidth + 10, singleHeight + 10); // border effect
    ctx.drawImage(img, x, y, singleWidth, singleHeight);
  });

  // --- Text Section at Bottom ---
  ctx.fillStyle = "white";
  ctx.textAlign = "center";

  // Names
  ctx.font = "bold 55px 'Brush Script MT', cursive";
  ctx.fillText("❤️💕❤️", stripWidth / 2, stripHeight - 120);

  // Date with spacing above
  ctx.font = "40px 'Times New Roman', serif";
  ctx.fillText("3.20.2020", stripWidth / 2, stripHeight - 70);

  // Small hashtag
  ctx.font = "28px Arial";
  ctx.fillText("#Make Memories", stripWidth / 2, stripHeight - 35);

  // Show final strip
  const stripImg = document.createElement("img");
  stripImg.src = stripCanvas.toDataURL("image/png");
  stripImg.style.marginTop = "15px";
  stripImg.style.width = "250px"; // slightly bigger preview
  photosContainer.appendChild(stripImg);

  // Download button
  downloadButton.onclick = () => {
    const link = document.createElement("a");
    link.href = stripImg.src;
    link.download = "photo_strip.png";
    link.click();
  };
}

