const API_KEY = "2af23fa2252d4114b524eb3ec55e7fda"; // Replace with your NewsAPI key
const newsDiv = document.getElementById("news");

// Pagination variables
let currentPage = 1;
let articlesPerPage = 6;
let allArticles = [];
let currentCategory = 'general';
let currentSearchQuery = '';

// Enhanced loading state
function showLoading(message = "Loading latest news...") {
  newsDiv.innerHTML = `
    <div class="loading-container">
      <div class="loading-spinner"></div>
      <p>${message}</p>
    </div>
  `;
}

// Enhanced error state
function showError(message) {
  newsDiv.innerHTML = `
    <div class="loading-container">
      <i class="fas fa-exclamation-triangle" style="font-size: 3rem; color: #ff00ff; margin-bottom: 20px;"></i>
      <p style="color: #ff6b6b; font-weight: 600;">${message}</p>
      <button onclick="fetchNews()" style="margin-top: 20px; padding: 12px 24px; background: linear-gradient(135deg, #00ffff 0%, #0080ff 100%); color: #000000; border: none; border-radius: 25px; cursor: pointer; font-weight: 600; transition: all 0.3s ease;">
        <i class="fas fa-redo"></i> Try Again
      </button>
    </div>
  `;
}

// Enhanced no results state
function showNoResults(message) {
  newsDiv.innerHTML = `
    <div class="loading-container">
      <i class="fas fa-search" style="font-size: 3rem; color: #00ffff; margin-bottom: 20px;"></i>
      <p style="color: #ffffff; font-weight: 600;">${message}</p>
      <button onclick="fetchNews()" style="margin-top: 20px; padding: 12px 24px; background: linear-gradient(135deg, #ff00ff 0%, #ff0080 100%); color: white; border: none; border-radius: 25px; cursor: pointer; font-weight: 600; transition: all 0.3s ease;">
        <i class="fas fa-home"></i> Browse All News
      </button>
    </div>
  `;
}

// Display articles with pagination
function displayArticles(articles, page = 1) {
  if (!articles || articles.length === 0) {
    showNoResults("No articles found.");
    return;
  }

  allArticles = articles;
  currentPage = page;
  
  const startIndex = (page - 1) * articlesPerPage;
  const endIndex = startIndex + articlesPerPage;
  const pageArticles = articles.slice(startIndex, endIndex);
  
  newsDiv.innerHTML = "";
  
  // Display articles for current page
  pageArticles.forEach((article, index) => {
    const div = document.createElement("div");
    div.className = "article";
    div.style.animationDelay = `${index * 0.15}s`;

    div.innerHTML = `
      ${article.urlToImage ? `<img src="${article.urlToImage}" alt="news image" onerror="this.style.display='none'">` : ""}
      <h2><a href="${article.url}" target="_blank">${article.title}</a></h2>
      <p>${article.description || "No description available."}</p>
      <small><i class="fas fa-clock"></i> Published: ${new Date(article.publishedAt).toLocaleString()}</small>
      <div style="margin: 15px 20px;">
        <a href="${article.url}" target="_blank" style="display: inline-block; padding: 10px 20px; background: linear-gradient(135deg, #00ffff 0%, #0080ff 100%); color: #000000; text-decoration: none; border-radius: 25px; font-weight: 600; transition: all 0.3s ease; box-shadow: 0 4px 15px rgba(0, 255, 255, 0.4);">
          <i class="fas fa-external-link-alt"></i> Read Full Article
        </a>
      </div>
    `;

    newsDiv.appendChild(div);
  });
  
  // Add pagination controls
  addPaginationControls(articles.length, page);
}

// Add pagination controls
function addPaginationControls(totalArticles, currentPage) {
  const totalPages = Math.ceil(totalArticles / articlesPerPage);
  
  if (totalPages <= 1) return;
  
  const paginationDiv = document.createElement("div");
  paginationDiv.className = "pagination-container";
  paginationDiv.style.cssText = `
    grid-column: 1/-1;
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 10px;
    margin-top: 30px;
    padding: 20px;
    background: rgba(0, 0, 0, 0.8);
    border-radius: 20px;
    border: 1px solid rgba(0, 255, 255, 0.3);
    backdrop-filter: blur(10px);
  `;
  
  // Previous button
  const prevBtn = document.createElement("button");
  prevBtn.innerHTML = '<i class="fas fa-chevron-left"></i> Previous';
  prevBtn.disabled = currentPage === 1;
  prevBtn.onclick = () => goToPage(currentPage - 1);
  prevBtn.style.cssText = `
    padding: 12px 20px;
    border: none;
    background: ${currentPage === 1 ? 'rgba(128, 128, 128, 0.3)' : 'linear-gradient(135deg, #00ffff 0%, #0080ff 100%)'};
    color: ${currentPage === 1 ? '#666' : '#000000'};
    border-radius: 25px;
    cursor: ${currentPage === 1 ? 'not-allowed' : 'pointer'};
    font-weight: 600;
    transition: all 0.3s ease;
    opacity: ${currentPage === 1 ? '0.5' : '1'};
  `;
  
  // Page info
  const pageInfo = document.createElement("span");
  pageInfo.innerHTML = `Page ${currentPage} of ${totalPages}`;
  pageInfo.style.cssText = `
    color: #ffffff;
    font-weight: 600;
    padding: 0 20px;
    font-size: 1.1rem;
  `;
  
  // Next button
  const nextBtn = document.createElement("button");
  nextBtn.innerHTML = 'Next <i class="fas fa-chevron-right"></i>';
  nextBtn.disabled = currentPage === totalPages;
  nextBtn.onclick = () => goToPage(currentPage + 1);
  nextBtn.style.cssText = `
    padding: 12px 20px;
    border: none;
    background: ${currentPage === totalPages ? 'rgba(128, 128, 128, 0.3)' : 'linear-gradient(135deg, #00ffff 0%, #0080ff 100%)'};
    color: ${currentPage === totalPages ? '#666' : '#000000'};
    border-radius: 25px;
    cursor: ${currentPage === totalPages ? 'not-allowed' : 'pointer'};
    font-weight: 600;
    transition: all 0.3s ease;
    opacity: ${currentPage === totalPages ? '0.5' : '1'};
  `;
  
  // Page numbers
  const pageNumbersDiv = document.createElement("div");
  pageNumbersDiv.style.cssText = `
    display: flex;
    gap: 5px;
    align-items: center;
  `;
  
  // Show page numbers (max 5 pages)
  const startPage = Math.max(1, currentPage - 2);
  const endPage = Math.min(totalPages, currentPage + 2);
  
  for (let i = startPage; i <= endPage; i++) {
    const pageBtn = document.createElement("button");
    pageBtn.innerHTML = i.toString();
    pageBtn.onclick = () => goToPage(i);
    pageBtn.style.cssText = `
      width: 40px;
      height: 40px;
      border: none;
      border-radius: 50%;
      background: ${i === currentPage ? 'linear-gradient(135deg, #ff00ff 0%, #ff0080 100%)' : 'rgba(0, 255, 255, 0.2)'};
      color: ${i === currentPage ? '#ffffff' : '#00ffff'};
      cursor: pointer;
      font-weight: 600;
      transition: all 0.3s ease;
      border: 1px solid ${i === currentPage ? 'rgba(255, 0, 255, 0.5)' : 'rgba(0, 255, 255, 0.3)'};
    `;
    
    pageBtn.onmouseover = function() {
      if (i !== currentPage) {
        this.style.background = 'rgba(0, 255, 255, 0.3)';
        this.style.transform = 'scale(1.1)';
      }
    };
    
    pageBtn.onmouseout = function() {
      if (i !== currentPage) {
        this.style.background = 'rgba(0, 255, 255, 0.2)';
        this.style.transform = 'scale(1)';
      }
    };
    
    pageNumbersDiv.appendChild(pageBtn);
  }
  
  // Add all elements to pagination container
  paginationDiv.appendChild(prevBtn);
  paginationDiv.appendChild(pageInfo);
  paginationDiv.appendChild(pageNumbersDiv);
  paginationDiv.appendChild(nextBtn);
  
  newsDiv.appendChild(paginationDiv);
}

// Go to specific page
function goToPage(page) {
  if (page < 1) return;
  
  const totalPages = Math.ceil(allArticles.length / articlesPerPage);
  if (page > totalPages) return;
  
  // Smooth scroll to top
  window.scrollTo({ top: 0, behavior: 'smooth' });
  
  // Display articles for the selected page
  displayArticles(allArticles, page);
}

// Fetch news by category
async function fetchNews(category = "general") {
  showLoading("Loading latest news...");
  
  // Reset pagination
  currentPage = 1;
  currentCategory = category;
  currentSearchQuery = '';
  
  // Add active state to category buttons
  document.querySelectorAll('.category-btn').forEach(btn => {
    btn.classList.remove('active');
  });
  event?.target?.classList.add('active');

  const url = `https://newsapi.org/v2/top-headlines?country=us&category=${category}&apiKey=${API_KEY}`;

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error("Failed to fetch news");

    const data = await response.json();
    
    if (!data.articles || data.articles.length === 0) {
      showNoResults("No news found for this category.");
      return;
    }

    displayArticles(data.articles, 1);

  } catch (error) {
    showError(`Error: ${error.message}`);
  }
}

// Search functionality
async function searchNews() {
  const query = document.getElementById("searchInput").value.trim();
  if (!query) {
    // Enhanced alert with better styling
    const alertDiv = document.createElement('div');
    alertDiv.style.cssText = `
      position: fixed; top: 20px; right: 20px; 
      background: linear-gradient(135deg, #ff00ff 0%, #ff0080 100%); 
      color: white; padding: 15px 25px; border-radius: 10px; 
      box-shadow: 0 8px 25px rgba(255, 0, 255, 0.4); z-index: 1000;
      font-weight: 600; animation: slideInRight 0.3s ease;
    `;
    alertDiv.innerHTML = '<i class="fas fa-exclamation-circle"></i> Please enter a search keyword.';
    document.body.appendChild(alertDiv);
    
    setTimeout(() => {
      alertDiv.style.animation = 'slideOutRight 0.3s ease';
      setTimeout(() => alertDiv.remove(), 300);
    }, 3000);
    return;
  }

  showLoading(`Searching for "${query}"...`);
  
  // Reset pagination
  currentPage = 1;
  currentSearchQuery = query;

  const url = `https://newsapi.org/v2/everything?q=${query}&apiKey=${API_KEY}`;

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error("Failed to fetch news");

    const data = await response.json();
    
    if (!data.articles || data.articles.length === 0) {
      showNoResults(`No results found for "${query}".`);
      return;
    }

    displayArticles(data.articles, 1);

  } catch (error) {
    showError(`Error: ${error.message}`);
  }
}

// Enhanced search with Enter key support
document.getElementById("searchInput").addEventListener("keypress", function(event) {
  if (event.key === "Enter") {
    searchNews();
  }
});

// Change articles per page
function changeArticlesPerPage() {
  const newArticlesPerPage = parseInt(document.getElementById("articlesPerPage").value);
  articlesPerPage = newArticlesPerPage;
  
  // Reset to first page and redisplay current articles
  if (allArticles.length > 0) {
    currentPage = 1;
    displayArticles(allArticles, 1);
    
    // Show notification
    showNotification(`Articles per page changed to ${newArticlesPerPage}`, 'success');
  }
}

// Sort articles
function sortArticles() {
  const sortBy = document.getElementById("sortBy").value;
  
  if (allArticles.length > 0) {
    const sortedArticles = [...allArticles];
    
    switch (sortBy) {
      case 'publishedAt':
        sortedArticles.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
        break;
      case 'relevance':
        // For search results, relevance is already handled by API
        // For category results, we'll sort by title
        sortedArticles.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case 'popularity':
        // Sort by title length as a simple popularity indicator
        sortedArticles.sort((a, b) => b.title.length - a.title.length);
        break;
    }
    
    allArticles = sortedArticles;
    currentPage = 1;
    displayArticles(allArticles, 1);
    
    // Show notification
    showNotification(`Articles sorted by ${sortBy}`, 'success');
  }
}

// Show notification
function showNotification(message, type = 'info') {
  const notification = document.createElement('div');
  notification.className = 'notification';
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: ${type === 'success' ? 'linear-gradient(135deg, #00ff88 0%, #00cc66 100%)' : 'linear-gradient(135deg, #00ffff 0%, #0080ff 100%)'};
    color: #000000;
    padding: 15px 25px;
    border-radius: 15px;
    box-shadow: 0 8px 25px rgba(0, 255, 255, 0.4);
    z-index: 1000;
    font-weight: 600;
    animation: slideInRight 0.3s ease;
    max-width: 300px;
    word-wrap: break-word;
  `;
  
  notification.innerHTML = `<i class="fas fa-${type === 'success' ? 'check-circle' : 'info-circle'}"></i> ${message}`;
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.style.animation = 'slideOutRight 0.3s ease';
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

// Add active state styles for category buttons
document.addEventListener('DOMContentLoaded', function() {
  // Add active state to first category button
  document.querySelector('.category-btn').classList.add('active');
  
  // Add click event listeners for better UX
  document.querySelectorAll('.category-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
      this.classList.add('active');
    });
  });
  
  // Initialize settings
  initializeSettings();
});

// Initialize settings
function initializeSettings() {
  // Set default values
  document.getElementById('articlesPerPage').value = articlesPerPage;
  document.getElementById('sortBy').value = 'publishedAt';
}

// Load default news
fetchNews();
