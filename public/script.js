// Tab switching
const tabButtons = document.querySelectorAll('.tab-button');
const tabContents = document.querySelectorAll('.tab-content');

tabButtons.forEach(button => {
  button.addEventListener('click', () => {
    const tabName = button.dataset.tab;

    // Update active tab button
    tabButtons.forEach(btn => btn.classList.remove('active'));
    button.classList.add('active');

    // Update active tab content
    tabContents.forEach(content => content.classList.remove('active'));
    document.getElementById(`${tabName}-tab`).classList.add('active');

    // Hide results and errors when switching tabs
    hideResults();
    hideError();
  });
});

// Image upload handling
const uploadArea = document.getElementById('upload-area');
const fileInput = document.getElementById('file-input');
const previewArea = document.getElementById('preview-area');
const previewImage = document.getElementById('preview-image');
const removeImageBtn = document.getElementById('remove-image');
const analyzeImageBtn = document.getElementById('analyze-image-btn');

let selectedFile = null;

// Click to browse
uploadArea.addEventListener('click', () => {
  fileInput.click();
});

// File input change
fileInput.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (file) {
    handleFile(file);
  }
});

// Drag and drop
uploadArea.addEventListener('dragover', (e) => {
  e.preventDefault();
  uploadArea.classList.add('drag-over');
});

uploadArea.addEventListener('dragleave', () => {
  uploadArea.classList.remove('drag-over');
});

uploadArea.addEventListener('drop', (e) => {
  e.preventDefault();
  uploadArea.classList.remove('drag-over');

  const file = e.dataTransfer.files[0];
  if (file && file.type.startsWith('image/')) {
    handleFile(file);
  } else {
    showError('Please drop a valid image file');
  }
});

// Paste image from clipboard
document.addEventListener('paste', (e) => {
  const items = e.clipboardData.items;
  for (let item of items) {
    if (item.type.startsWith('image/')) {
      const file = item.getAsFile();
      handleFile(file);

      // Switch to image tab
      tabButtons[0].click();
      break;
    }
  }
});

function handleFile(file) {
  if (!file.type.startsWith('image/')) {
    showError('Please select a valid image file');
    return;
  }

  if (file.size > 10 * 1024 * 1024) {
    showError('Image size must be less than 10MB');
    return;
  }

  selectedFile = file;

  // Show preview
  const reader = new FileReader();
  reader.onload = (e) => {
    previewImage.src = e.target.result;
    uploadArea.style.display = 'none';
    previewArea.style.display = 'block';
    analyzeImageBtn.disabled = false;
  };
  reader.readAsDataURL(file);

  hideError();
}

removeImageBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  resetImageUpload();
});

function resetImageUpload() {
  selectedFile = null;
  fileInput.value = '';
  previewImage.src = '';
  uploadArea.style.display = 'block';
  previewArea.style.display = 'none';
  analyzeImageBtn.disabled = true;
}

// Text input handling
const textInput = document.getElementById('text-input');
const analyzeTextBtn = document.getElementById('analyze-text-btn');

textInput.addEventListener('input', () => {
  analyzeTextBtn.disabled = textInput.value.trim().length === 0;
  hideError();
});

// Analysis functions
analyzeImageBtn.addEventListener('click', async () => {
  if (!selectedFile) return;

  const formData = new FormData();
  formData.append('image', selectedFile);

  await analyzeContent('/api/analyze-image', formData, true);
});

analyzeTextBtn.addEventListener('click', async () => {
  const content = textInput.value.trim();
  if (!content) return;

  await analyzeContent('/api/analyze-text', { content }, false);
});

async function analyzeContent(endpoint, data, isFormData) {
  showLoading();
  hideError();
  hideResults();

  try {
    const options = {
      method: 'POST',
      body: isFormData ? data : JSON.stringify(data)
    };

    if (!isFormData) {
      options.headers = {
        'Content-Type': 'application/json'
      };
    }

    const response = await fetch(endpoint, options);
    const result = await response.json();

    hideLoading();

    if (!response.ok) {
      throw new Error(result.error || 'Analysis failed');
    }

    displayResults(result.result, result.threshold);

  } catch (error) {
    hideLoading();
    showError(error.message || 'An error occurred during analysis');
  }
}

function displayResults(result, threshold) {
  const resultsSection = document.getElementById('results-section');
  const resultStatus = document.getElementById('result-status');
  const resultProbability = document.getElementById('result-probability');
  const resultReasoning = document.getElementById('result-reasoning');
  const indicatorsSection = document.getElementById('indicators-section');
  const indicatorsList = document.getElementById('indicators-list');

  // Determine status
  let status = 'safe';
  let statusText = '✅ Looks Safe';

  if (result.probability >= threshold) {
    if (result.probability >= 70) {
      status = 'danger';
      statusText = '🚨 High Risk Scam';
    } else {
      status = 'warning';
      statusText = '⚠️ Potential Scam';
    }
  }

  resultStatus.className = `result-status ${status}`;
  resultStatus.textContent = statusText;
  resultProbability.textContent = `${result.probability}% Risk`;
  resultReasoning.textContent = result.reasoning;

  // Display indicators if any
  if (result.indicators && result.indicators.length > 0) {
    indicatorsList.innerHTML = '';
    result.indicators.forEach(indicator => {
      const li = document.createElement('li');
      li.textContent = indicator;
      indicatorsList.appendChild(li);
    });
    indicatorsSection.style.display = 'block';
  } else {
    indicatorsSection.style.display = 'none';
  }

  resultsSection.style.display = 'block';

  // Scroll to results
  resultsSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function showLoading() {
  document.getElementById('loading').style.display = 'block';
}

function hideLoading() {
  document.getElementById('loading').style.display = 'none';
}

function showError(message) {
  const errorElement = document.getElementById('error-message');
  errorElement.textContent = message;
  errorElement.style.display = 'block';
}

function hideError() {
  document.getElementById('error-message').style.display = 'none';
}

function hideResults() {
  document.getElementById('results-section').style.display = 'none';
}

// Check API health on load
window.addEventListener('load', async () => {
  try {
    const response = await fetch('/api/health');
    const data = await response.json();
    console.log('API Status:', data);
  } catch (error) {
    console.error('API health check failed:', error);
  }
});
