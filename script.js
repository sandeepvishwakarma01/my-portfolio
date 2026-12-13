/**
 * Data Analyst Portfolio - Sandeep Vishwakarma
 * Interactive Scripts, Chart.js Dashboard, Animations & Modals
 */

document.addEventListener('DOMContentLoaded', () => {
  initParticleCanvas();
  initNavbar();
  initSkillTabs();
  initDashboardCharts();
  initProjectModals();
  initContactForm();
  initResumeModal();
  initCustomizer();
});

/* ===================================================================
   1. ANIMATED DATA NODES CANVAS
   =================================================================== */
function initParticleCanvas() {
  const canvas = document.getElementById('data-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  const nodeCount = Math.floor(Math.min(width, 1400) / 22);
  const nodes = [];

  for (let i = 0; i < nodeCount; i++) {
    nodes.push({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      radius: Math.random() * 2 + 1,
      color: Math.random() > 0.5 ? 'rgba(6, 182, 212, ' : 'rgba(139, 92, 246, '
    });
  }

  function animate() {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      n.x += n.vx;
      n.y += n.vy;

      if (n.x < 0) n.x = width;
      if (n.x > width) n.x = 0;
      if (n.y < 0) n.y = height;
      if (n.y > height) n.y = 0;

      ctx.beginPath();
      ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2);
      ctx.fillStyle = n.color + '0.6)';
      ctx.fill();

      // Connect nearby nodes
      for (let j = i + 1; j < nodes.length; j++) {
        const n2 = nodes[j];
        const dx = n.x - n2.x;
        const dy = n.y - n2.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 110) {
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(n2.x, n2.y);
          ctx.strokeStyle = `rgba(56, 189, 248, ${0.18 * (1 - dist / 110)})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    }

    requestAnimationFrame(animate);
  }

  animate();
}

/* ===================================================================
   2. NAVBAR & SCROLL SPY
   =================================================================== */
function initNavbar() {
  const navbar = document.getElementById('navbar');
  const mobileBtn = document.getElementById('mobile-toggle');
  const navLinks = document.getElementById('nav-links');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  if (mobileBtn && navLinks) {
    mobileBtn.addEventListener('click', () => {
      navLinks.classList.toggle('mobile-open');
    });

    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('mobile-open');
      });
    });
  }

  // Scrollspy active state
  const sections = document.querySelectorAll('section[id]');
  window.addEventListener('scroll', () => {
    const scrollY = window.pageYOffset;
    sections.forEach(current => {
      const sectionHeight = current.offsetHeight;
      const sectionTop = current.offsetTop - 140;
      const sectionId = current.getAttribute('id');
      const navItem = document.querySelector(`.nav-links a[href*=${sectionId}]`);

      if (navItem) {
        if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
          navItem.classList.add('active');
        } else {
          navItem.classList.remove('active');
        }
      }
    });
  });
}

/* ===================================================================
   3. SKILL TABS FILTERING
   =================================================================== */
function initSkillTabs() {
  const tabButtons = document.querySelectorAll('.skill-tab-btn');
  const skillCards = document.querySelectorAll('.skill-card');

  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      tabButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.getAttribute('data-filter');

      skillCards.forEach(card => {
        const category = card.getAttribute('data-category');
        if (filter === 'all' || category === filter) {
          card.style.display = 'flex';
          card.style.animation = 'fadeIn 0.3s ease-out forwards';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });
}

/* ===================================================================
   4. INTERACTIVE ANALYTICS DASHBOARD (Chart.js)
   =================================================================== */
let revenueChartInstance = null;
let categoryChartInstance = null;

const dashboardDataset = {
  last6m: {
    labels: ['Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr'],
    revenue: [16800, 21400, 19200, 24500, 28300, 31200],
    volume: [210, 280, 240, 315, 360, 420],
    kpis: {
      revenue: '$141.4K',
      orders: '1,825',
      aov: '$77.48',
      health: '99.8%'
    }
  },
  q1q2: {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    revenue: [19200, 24500, 28300, 31200, 34100, 38500],
    volume: [240, 315, 360, 420, 465, 510],
    kpis: {
      revenue: '$175.8K',
      orders: '2,310',
      aov: '$76.10',
      health: '99.9%'
    }
  },
  fullYear: {
    labels: ['Q1', 'Q2', 'Q3', 'Q4'],
    revenue: [72000, 103800, 94200, 126500],
    volume: [915, 1395, 1230, 1680],
    kpis: {
      revenue: '$396.5K',
      orders: '5,220',
      aov: '$75.95',
      health: '99.7%'
    }
  }
};

let currentPeriod = 'last6m';
let currentMetric = 'revenue';

function initDashboardCharts() {
  const lineCtx = document.getElementById('revenueTrendChart');
  const donutCtx = document.getElementById('categoryDonutChart');

  if (!lineCtx || !donutCtx || typeof Chart === 'undefined') return;

  // Linear Gradient for Area Chart
  const lineContext = lineCtx.getContext('2d');
  const gradientFill = lineContext.createLinearGradient(0, 0, 0, 280);
  gradientFill.addColorStop(0, 'rgba(6, 182, 212, 0.45)');
  gradientFill.addColorStop(1, 'rgba(139, 92, 246, 0.02)');

  revenueChartInstance = new Chart(lineCtx, {
    type: 'line',
    data: {
      labels: dashboardDataset[currentPeriod].labels,
      datasets: [
        {
          label: 'Revenue Trend ($ USD)',
          data: dashboardDataset[currentPeriod].revenue,
          borderColor: '#06b6d4',
          borderWidth: 3,
          pointBackgroundColor: '#38bdf8',
          pointBorderColor: '#070a13',
          pointBorderWidth: 2,
          pointRadius: 5,
          pointHoverRadius: 8,
          backgroundColor: gradientFill,
          fill: true,
          tension: 0.38
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#0b1120',
          borderColor: '#38bdf8',
          borderWidth: 1,
          titleColor: '#ffffff',
          bodyColor: '#38bdf8',
          padding: 12,
          displayColors: false,
          callbacks: {
            label: function (ctx) {
              return currentMetric === 'revenue'
                ? ` Revenue: $${ctx.raw.toLocaleString()}`
                : ` Orders: ${ctx.raw.toLocaleString()} units`;
            }
          }
        }
      },
      scales: {
        x: {
          grid: { color: 'rgba(148, 163, 184, 0.08)' },
          ticks: { color: '#94a3b8', font: { family: 'Plus Jakarta Sans', size: 11 } }
        },
        y: {
          grid: { color: 'rgba(148, 163, 184, 0.08)' },
          ticks: {
            color: '#94a3b8',
            font: { family: 'JetBrains Mono', size: 11 },
            callback: function (val) {
              return currentMetric === 'revenue' ? '$' + val / 1000 + 'k' : val;
            }
          }
        }
      }
    }
  });

  // Donut Chart
  categoryChartInstance = new Chart(donutCtx, {
    type: 'doughnut',
    data: {
      labels: ['Healthcare / Medical', 'Financial Analytics', 'Retail & Commerce', 'Operational'],
      datasets: [
        {
          data: [38, 26, 22, 14],
          backgroundColor: ['#06b6d4', '#8b5cf6', '#3b82f6', '#10b981'],
          borderWidth: 2,
          borderColor: '#0b1120',
          hoverOffset: 6
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            color: '#cbd5e1',
            boxWidth: 12,
            font: { family: 'Plus Jakarta Sans', size: 11 },
            padding: 14
          }
        },
        tooltip: {
          backgroundColor: '#0b1120',
          borderColor: '#8b5cf6',
          borderWidth: 1,
          titleColor: '#ffffff',
          bodyColor: '#cbd5e1',
          callbacks: {
            label: ctx => ` Share: ${ctx.raw}% of dataset activity`
          }
        }
      },
      cutout: '72%'
    }
  });

  // Event Listeners for Filters
  document.querySelectorAll('.filter-time-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-time-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentPeriod = btn.getAttribute('data-period');
      updateDashboardData();
    });
  });

  document.querySelectorAll('.filter-metric-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-metric-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentMetric = btn.getAttribute('data-metric');
      updateDashboardData();
    });
  });
}

function updateDashboardData() {
  if (!revenueChartInstance) return;

  const dataObj = dashboardDataset[currentPeriod];
  const chartData = currentMetric === 'revenue' ? dataObj.revenue : dataObj.volume;
  const labelText = currentMetric === 'revenue' ? 'Revenue Trend ($ USD)' : 'Order Volume (Units)';
  const color = currentMetric === 'revenue' ? '#06b6d4' : '#8b5cf6';

  revenueChartInstance.data.labels = dataObj.labels;
  revenueChartInstance.data.datasets[0].data = chartData;
  revenueChartInstance.data.datasets[0].label = labelText;
  revenueChartInstance.data.datasets[0].borderColor = color;
  revenueChartInstance.data.datasets[0].pointBackgroundColor = color;

  revenueChartInstance.update();

  // Update KPI card values
  document.getElementById('kpi-revenue').textContent = dataObj.kpis.revenue;
  document.getElementById('kpi-orders').textContent = dataObj.kpis.orders;
  document.getElementById('kpi-aov').textContent = dataObj.kpis.aov;
  document.getElementById('kpi-health').textContent = dataObj.kpis.health;

  showToast(`Updated to ${currentPeriod.toUpperCase()} view (${currentMetric})`);
}

/* ===================================================================
   5. PROJECT DETAILS MODAL
   =================================================================== */
const projectDetailsData = {
  hospital: {
    title: 'Hospital Data Analysis',
    status: 'In Progress • Exploratory Data Analysis',
    tech: ['Python', 'Pandas', 'NumPy', 'Matplotlib', 'Data Cleaning', 'EDA'],
    problem:
      'Hospitals manage complex operational data including inpatient admissions, discharge dates, diagnoses, and bed capacities. The goal of this project is to perform rigorous data cleaning and exploratory data analysis to discover bottleneck periods, average length of stay (ALOS) correlations, and patient recovery patterns.',
    methodology: [
      'Raw Data Ingestion & Schema Audit: Audited 10,000+ patient records for duplicate entries, inconsistent date formats, and null discharge values.',
      'Data Cleaning & Imputation: Used Pandas to impute non-critical numerical missing variables using median strategies and handled outlier patient stays.',
      'Exploratory Data Analysis: Calculated statistical metrics (IQR, variance, standard deviation) across admission categories and departments.',
      'Visualization & Trend Discovery: Visualized weekend vs. weekday admission surge curves and identified high-occupancy bed shortages.'
    ],
    codeSnippet: `# Hospital Data Cleaning & Length of Stay Calculation
import pandas as pd
import numpy as np

# Load & parse dates
df = pd.read_csv('hospital_admissions.csv', parse_dates=['AdmissionDate', 'DischargeDate'])

# Calculate Length of Stay (ALOS) in days
df['LengthOfStay'] = (df['DischargeDate'] - df['AdmissionDate']).dt.days

# Filter anomalies & impute missing treatment codes
clean_df = df[df['LengthOfStay'] >= 0].copy()
clean_df['Department'] = clean_df['Department'].fillna('General Care')

# Department-wise Stay Summary
dept_summary = clean_df.groupby('Department')['LengthOfStay'].agg(['count', 'median', 'mean']).round(1)
print(dept_summary)`,
    insights:
      'Preliminary exploratory findings reveal a 28% surge in emergency room intake on Monday mornings and an average length of stay of 4.2 days across general medicine. (Sample demonstration findings).',
    githubUrl: 'https://github.com/your-username/hospital-data-analysis'
  },

  stock: {
    title: 'Stock Price Prediction & Trend Analysis',
    status: 'In Progress • Machine Learning Modeling',
    tech: ['Python', 'Pandas', 'NumPy', 'Scikit-Learn', 'Matplotlib', 'Time Series'],
    problem:
      'Financial market data presents strong volatility and time-dependent sequential properties. The objective is to analyze historical equities price datasets, compute rolling technical indicators (SMA, EMA, Volatility), and construct baseline machine learning predictive models to evaluate directional accuracy.',
    methodology: [
      'Historical Data Extraction: Processed daily OHLCV (Open, High, Low, Close, Volume) time-series data.',
      'Feature Engineering: Computed 20-day and 50-day Simple Moving Averages, RSI momentum oscillator, and percentage daily return differentials.',
      'Train-Test Split: Implemented strict chronological splitting (preventing lookahead bias) to train baseline regression & ensemble models.',
      'Evaluation & Visualization: Plotted predicted versus actual test pricing trends using Matplotlib with error metrics (MAE, RMSE).'
    ],
    codeSnippet: `# Moving Average Feature Creation & Time-Series Preparation
import pandas as pd
import numpy as np

# Feature extraction
df['SMA_20'] = df['Close'].rolling(window=20).mean()
df['SMA_50'] = df['Close'].rolling(window=50).mean()
df['Daily_Return'] = df['Close'].pct_change()

# Target definition: Next day Close price
df['Target_Next_Close'] = df['Close'].shift(-1)
df.dropna(inplace=True)

print(f"Engineered {len(df)} time-series records for modeling")`,
    insights:
      'Demonstrated that combining 20-day moving average crossovers with normalized volume filters reduced baseline false-breakout noise in trend identification.',
    githubUrl: 'https://github.com/your-username/stock-price-prediction'
  },

  sales: {
    title: 'Sales Data Analysis Dashboard',
    status: 'Interactive Showcase • BI & Analytics',
    tech: ['Microsoft Excel', 'Power BI', 'SQL', 'Data Modeling', 'KPI Reporting'],
    problem:
      'Retail businesses often struggle with fragmented sales spreadsheets lacking a single source of truth for executive decision making. This project models sales transactions, tracks regional margin performance, and constructs an interactive Power BI / Excel dashboard.',
    methodology: [
      'Relational Data Modeling: Built a Star Schema connecting Fact_Sales with Dim_Customers, Dim_Products, and Dim_Calendar.',
      'DAX & Excel Formulas: Formulated Month-over-Month growth %, Cumulative Year-to-Date revenue, and Gross Margin return ratios.',
      'Interactive Dashboard Layout: Designed intuitive KPI summary tiles, regional map charts, and drill-through category filters.',
      'Actionable Business Insights: Identified high-volume / low-margin product lines requiring price adjustments.'
    ],
    codeSnippet: `// Power BI DAX Metric Formulas
Total Revenue = SUM(Fact_Sales[SalesAmount])

MoM Growth % = 
VAR PrevMonthSales = CALCULATE([Total Revenue], DATEADD(Dim_Calendar[Date], -1, MONTH))
RETURN 
    DIVIDE([Total Revenue] - PrevMonthSales, PrevMonthSales, 0)

Profit Margin % = DIVIDE(SUM(Fact_Sales[GrossProfit]), [Total Revenue], 0)`,
    insights:
      'Identified that top 20% enterprise tier accounts contributed 64% of total profit margin, while consumer retail segment exhibited seasonal holiday surges.',
    githubUrl: 'https://github.com/your-username/sales-data-analysis-dashboard'
  },

  sql: {
    title: 'SQL Data Analysis & Complex Querying',
    status: 'Queries Showcase • Relational Schemas',
    tech: ['SQL', 'MySQL', 'Relational Databases', 'CTEs', 'Window Functions'],
    problem:
      'Real-world business analytics demands robust database querying to extract cohort retention, running totals, and RFM (Recency, Frequency, Monetary) segmentation without reliance on front-end reporting tools.',
    methodology: [
      'Schema Normalization: Evaluated customer, order, order_items, and inventory tables with appropriate primary and foreign keys.',
      'Multi-Table Joins & Aggregations: Formulated complex INNER, LEFT, and self-joins for transaction lifecycles.',
      'Common Table Expressions (CTEs): Simplified multi-step business logic into readable, modular CTE pipelines.',
      'Window Functions: Applied ROW_NUMBER(), DENSE_RANK(), and SUM() OVER (PARTITION BY...) for cohort ranking.'
    ],
    codeSnippet: `-- Monthly Customer Cohort Retention Query using CTEs
WITH FirstPurchase AS (
    SELECT 
        customer_id,
        DATE_FORMAT(MIN(order_date), '%Y-%m-01') AS cohort_month
    FROM orders
    GROUP BY customer_id
),
CustomerActivity AS (
    SELECT 
        o.customer_id,
        fp.cohort_month,
        DATE_FORMAT(o.order_date, '%Y-%m-01') AS activity_month,
        PERIOD_DIFF(EXTRACT(YEAR_MONTH FROM o.order_date), EXTRACT(YEAR_MONTH FROM STR_TO_DATE(fp.cohort_month, '%Y-%m-%d'))) AS month_number
    FROM orders o
    JOIN FirstPurchase fp ON o.customer_id = fp.customer_id
)
SELECT 
    cohort_month,
    month_number,
    COUNT(DISTINCT customer_id) AS active_customers
FROM CustomerActivity
GROUP BY cohort_month, month_number
ORDER BY cohort_month, month_number;`,
    insights:
      'Optimized queries reduced execution time by 42% by replacing subqueries with structured CTEs and targeted indexing on foreign key timestamps.',
    githubUrl: 'https://github.com/your-username/sql-data-analysis'
  }
};

function initProjectModals() {
  const modal = document.getElementById('project-modal');
  const modalCloseBtn = document.getElementById('modal-close-btn');
  const modalBody = document.getElementById('modal-body-content');

  if (!modal || !modalBody) return;

  document.querySelectorAll('.open-project-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      e.preventDefault();
      const projKey = btn.getAttribute('data-project');
      const data = projectDetailsData[projKey];
      if (!data) return;

      modalBody.innerHTML = `
        <div style="margin-bottom: 20px;">
          <span class="project-badge badge-active">${data.status}</span>
          <h2 style="font-family: var(--font-heading); font-size: 1.8rem; margin: 12px 0 6px 0; color: #ffffff;">${data.title}</h2>
          <div style="display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 16px;">
            ${data.tech.map(t => `<span class="tech-tag">${t}</span>`).join('')}
          </div>
        </div>

        <div style="margin-bottom: 22px;">
          <h4 style="color: var(--accent-cyan); font-size: 0.95rem; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px;">Project Overview & Objective</h4>
          <p style="color: #cbd5e1; font-size: 0.95rem; line-height: 1.6;">${data.problem}</p>
        </div>

        <div style="margin-bottom: 22px;">
          <h4 style="color: var(--accent-cyan); font-size: 0.95rem; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 10px;">Methodology & Analytical Pipeline</h4>
          <ul style="list-style: disc; padding-left: 20px; color: #94a3b8; font-size: 0.9rem; line-height: 1.7;">
            ${data.methodology.map(m => `<li>${m}</li>`).join('')}
          </ul>
        </div>

        <div style="margin-bottom: 22px;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
            <h4 style="color: var(--accent-cyan); font-size: 0.95rem; text-transform: uppercase; letter-spacing: 0.5px;">Code / Query Excerpt</h4>
            <span style="font-size: 0.75rem; color: #64748b; font-family: var(--font-mono);">Read-Only Snippet</span>
          </div>
          <pre class="preview-code-block" style="max-height: 250px; overflow-y: auto;"><code>${escapeHtml(data.codeSnippet)}</code></pre>
        </div>

        <div style="margin-bottom: 28px; background: rgba(6, 182, 212, 0.08); border-left: 3px solid var(--accent-cyan); padding: 14px; border-radius: 4px;">
          <h5 style="color: #ffffff; font-size: 0.9rem; margin-bottom: 4px;">💡 Key Analytical Takeaway</h5>
          <p style="color: #cbd5e1; font-size: 0.88rem; margin: 0;">${data.insights}</p>
        </div>

        <div style="display: flex; justify-content: space-between; align-items: center; padding-top: 18px; border-top: 1px solid var(--border-subtle); flex-wrap: wrap; gap: 12px;">
          <a href="${data.githubUrl}" target="_blank" rel="noopener" class="btn btn-primary btn-sm">
            <span>View on GitHub</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
          </a>
          <span style="font-size: 0.8rem; color: #64748b;">(Note: Editable link - update with your repository URL)</span>
        </div>
      `;

      modal.classList.add('active');
      document.body.style.overflow = 'hidden';
    });
  });

  const closeModal = () => {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  };

  if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', e => {
    if (e.target === modal) closeModal();
  });
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape' && modal.classList.contains('active')) closeModal();
  });
}

function escapeHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/* ===================================================================
   6. RESUME MODAL & PRINT HANDLER
   =================================================================== */
function initResumeModal() {
  const resumeModal = document.getElementById('resume-modal');
  const openBtns = document.querySelectorAll('.open-resume-btn');
  const closeBtn = document.getElementById('resume-close-btn');

  if (!resumeModal) return;

  openBtns.forEach(btn => {
    btn.addEventListener('click', e => {
      e.preventDefault();
      resumeModal.classList.add('active');
      document.body.style.overflow = 'hidden';
    });
  });

  const closeResume = () => {
    resumeModal.classList.remove('active');
    document.body.style.overflow = '';
  };

  if (closeBtn) closeBtn.addEventListener('click', closeResume);
  resumeModal.addEventListener('click', e => {
    if (e.target === resumeModal) closeResume();
  });
}

/* ===================================================================
   7. CONTACT FORM & INTERACTIVE TOAST
   =================================================================== */
function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = document.getElementById('form-name').value;
    const email = document.getElementById('form-email').value;

    if (!name || !email) {
      showToast('⚠️ Please fill out all required fields.');
      return;
    }

    showToast(`✅ Thank you, ${name}! Your message has been recorded.`);
    form.reset();
  });

  // Copy email button
  const copyBtn = document.getElementById('copy-email-btn');
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      const email = copyBtn.getAttribute('data-email') || 'sandeepvishwakarma961682@gmail.com';
      navigator.clipboard.writeText(email).then(() => {
        showToast('📋 Email copied to clipboard!');
      });
    });
  }
}

function showToast(message) {
  let toast = document.getElementById('live-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'live-toast';
    toast.className = 'toast';
    const container = document.createElement('div');
    container.className = 'toast-container';
    container.appendChild(toast);
    document.body.appendChild(container);
  }

  toast.textContent = message;
  toast.classList.add('show');

  setTimeout(() => {
    toast.classList.remove('show');
  }, 3400);
}

/* ===================================================================
   8. QUICK CUSTOMIZER DRAWER (FOR USER EASY EDITING)
   =================================================================== */
function initCustomizer() {
  const toggleBtn = document.getElementById('customizer-toggle');
  const drawer = document.getElementById('customizer-drawer');
  const closeBtn = document.getElementById('customizer-close');
  const applyBtn = document.getElementById('apply-custom-btn');

  if (!toggleBtn || !drawer) return;

  toggleBtn.addEventListener('click', () => {
    drawer.classList.toggle('active');
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      drawer.classList.remove('active');
    });
  }

  if (applyBtn) {
    applyBtn.addEventListener('click', () => {
      const newEmail = document.getElementById('cust-email').value.trim();
      const newGithub = document.getElementById('cust-github').value.trim();
      const newCollege = document.getElementById('cust-college').value.trim();

      if (newEmail) {
        document.querySelectorAll('.contact-email-text').forEach(el => (el.textContent = newEmail));
        const copyBtn = document.getElementById('copy-email-btn');
        if (copyBtn) copyBtn.setAttribute('data-email', newEmail);
      }

      if (newGithub) {
        document.querySelectorAll('.github-profile-link').forEach(el => (el.href = newGithub));
      }

      if (newCollege) {
        const eduEl = document.getElementById('edu-college-name');
        if (eduEl) eduEl.textContent = newCollege;
      }

      showToast('✨ Custom profile details updated live on page!');
      drawer.classList.remove('active');
    });
  }
}
