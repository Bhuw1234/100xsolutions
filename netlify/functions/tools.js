// Tools data - 100xSolutions Public Tools Directory
const tools = [
  // Career Tools
  {
    id: 'placement-probability',
    title: 'Placement Probability Meter',
    category: 'career',
    description: 'Estimate your chances of landing a job based on your profile',
    url: 'https://100xsolutions.live/career/placement-probability/',
    icon: '🎯'
  },
  {
    id: 'career-switch-risk',
    title: 'Career Switch Risk Calculator',
    category: 'career',
    description: 'Calculate the risks of switching careers',
    url: 'https://100xsolutions.live/career/career-switch-risk/',
    icon: '⚖️'
  },
  {
    id: 'income-path-finder',
    title: 'Reality-Based Income Path Finder',
    category: 'career',
    description: 'Find realistic income paths based on your skills',
    url: 'https://100xsolutions.live/career/income-path-finder/',
    icon: '💰'
  },
  {
    id: 'skill-gap-visualizer',
    title: 'Future Skill Gap Visualizer',
    category: 'career',
    description: 'Visualize skill gaps for future job requirements',
    url: 'https://100xsolutions.live/career/skill-gap-visualizer/',
    icon: '📊'
  },
  {
    id: 'time-to-goal',
    title: 'Time-to-Goal Money Visualizer',
    category: 'career',
    description: 'Visualize timeline to reach financial goals',
    url: 'https://100xsolutions.live/career/time-to-goal/',
    icon: '⏰'
  },
  {
    id: 'get-rich-reality',
    title: 'Get-Rich-Fast Reality Simulator',
    category: 'career',
    description: 'Reality check for get-rich-quick schemes',
    url: 'https://100xsolutions.live/career/get-rich-reality/',
    icon: '🎰'
  },
  {
    id: 'desire-cycle',
    title: 'Desire Cycle Explainer',
    category: 'career',
    description: 'Understand and break unproductive desire cycles',
    url: 'https://100xsolutions.live/career/desire-cycle/',
    icon: '🔄'
  },
  
  // Finance/Markets Tools
  {
    id: 'retail-investor-simulator',
    title: 'Retail Investor Mistake Simulator',
    category: 'finance',
    description: 'Simulate common mistakes retail investors make',
    url: 'https://100xsolutions.live/finance/retail-investor-simulator/',
    icon: '📉'
  },
  {
    id: 'sentiment-vs-data',
    title: 'Sentiment vs Data Visualizer',
    category: 'finance',
    description: 'Compare market sentiment with actual data',
    url: 'https://100xsolutions.live/finance/sentiment-vs-data/',
    icon: '📈'
  },
  {
    id: 'market-difference',
    title: 'Market Difference Visualizer',
    category: 'finance',
    description: 'Visualize differences between market segments',
    url: 'https://100xsolutions.live/finance/market-difference/',
    icon: '📊'
  },
  {
    id: 'exchange-rate',
    title: 'Best Exchange Rate Today',
    category: 'finance',
    description: 'Find best currency exchange rates',
    url: 'https://100xsolutions.live/finance/exchange-rate/',
    icon: '💱'
  },
  {
    id: 'passive-income-tax',
    title: 'Passive Income Tax Estimator',
    category: 'finance',
    description: 'Estimate taxes on passive income',
    url: 'https://100xsolutions.live/finance/passive-income-tax/',
    icon: '🧾'
  },
  {
    id: 'silent-risk',
    title: 'Silent Risk Exposure Map',
    category: 'finance',
    description: 'Identify hidden financial risks',
    url: 'https://100xsolutions.live/finance/silent-risk/',
    icon: '⚠️'
  },
  {
    id: 'macro-reality',
    title: 'Macro Reality Tool',
    category: 'finance',
    description: 'Understand macroeconomic impacts on finances',
    url: 'https://100xsolutions.live/finance/macro-reality/',
    icon: '🌍'
  },
  
  // YouTube Creator Tools
  {
    id: 'youtube-revenue',
    title: 'YouTube Revenue Calculator',
    category: 'youtube',
    description: 'Calculate estimated YouTube revenue',
    url: 'https://100xsolutions.live/youtube/youtube-revenue/',
    icon: '📺'
  },
  {
    id: 'youtube-tags',
    title: 'YouTube Tags Generator',
    category: 'youtube',
    description: 'Generate effective YouTube video tags',
    url: 'https://100xsolutions.live/youtube/youtube-tags/',
    icon: '🏷️'
  },
  {
    id: 'youtube-title',
    title: 'YouTube Title Tester',
    category: 'youtube',
    description: 'Test and improve YouTube video titles',
    url: 'https://100xsolutions.live/youtube/youtube-title/',
    icon: '✍️'
  },
  
  // Psychology/Attention Tools
  {
    id: 'attention-hijack',
    title: 'Attention Hijack Meter',
    category: 'psychology',
    description: 'Measure how much your attention is hijacked',
    url: 'https://100xsolutions.live/psychology/attention-hijack/',
    icon: '🎣'
  },
  {
    id: 'beauty-roi',
    title: 'Beauty ROI Calculator',
    category: 'psychology',
    description: 'Calculate return on investment for beauty products',
    url: 'https://100xsolutions.live/psychology/beauty-roi/',
    icon: '💄'
  },
  
  // Developer Utility Tools
  {
    id: 'api-visualizer',
    title: 'API Visualizer',
    category: 'developer',
    description: 'Visualize and test API responses',
    url: 'https://100xsolutions.live/developer/api-visualizer/',
    icon: '🔌'
  },
  {
    id: 'regex-explainer',
    title: 'Regex Explainer',
    category: 'developer',
    description: 'Explain and test regular expressions',
    url: 'https://100xsolutions.live/developer/regex-explainer/',
    icon: '🔍'
  },
  {
    id: 'crop-photo',
    title: 'Crop Photo Tool',
    category: 'developer',
    description: 'Quick photo cropping tool',
    url: 'https://100xsolutions.live/developer/crop-photo/',
    icon: '✂️'
  },
  {
    id: 'apology-generator',
    title: 'Apology Message Generator',
    category: 'developer',
    description: 'Generate professional apology messages',
    url: 'https://100xsolutions.live/developer/apology-generator/',
    icon: '🙏'
  },
  
  // Information/News Tools
  {
    id: 'top-news',
    title: 'Top 5 News',
    category: 'information',
    description: 'Get top 5 news headlines',
    url: 'https://100xsolutions.live/information/top-news/',
    icon: '📰'
  },
  {
    id: 'historical-context',
    title: 'Historical Context Checker',
    category: 'information',
    description: 'Check historical context of events',
    url: 'https://100xsolutions.live/information/historical-context/',
    icon: '📜'
  },
  
  // Health/Lifestyle Tools
  {
    id: 'daily-food-plan',
    title: 'Daily Food Plan Generator',
    category: 'health',
    description: 'Generate daily food plans',
    url: 'https://100xsolutions.live/health/daily-food-plan/',
    icon: '🍎'
  },
  {
    id: 'health-risk',
    title: 'Daily Health Risk Signal',
    category: 'health',
    description: 'Check daily health risk factors',
    url: 'https://100xsolutions.live/health/health-risk/',
    icon: '🏥'
  },
  {
    id: 'micro-climate',
    title: 'Micro-Climate Lifestyle Planner',
    category: 'health',
    description: 'Plan lifestyle based on micro-climate',
    url: 'https://100xsolutions.live/health/micro-climate/',
    icon: '🌡️'
  },
  {
    id: 'weather-risk',
    title: 'Today Weather Risk',
    category: 'health',
    description: 'Check weather-related health risks',
    url: 'https://100xsolutions.live/health/weather-risk/',
    icon: '🌤️'
  },
  
  // Law-Related India Tools
  {
    id: 'govt-office',
    title: 'Which Govt Office to Approach',
    category: 'law',
    description: 'Find which government office to contact',
    url: 'https://100xsolutions.live/law/govt-office/',
    icon: '🏛️'
  },
  {
    id: 'rti-helper',
    title: 'RTI Helper',
    category: 'law',
    description: 'Guide for filing RTI applications',
    url: 'https://100xsolutions.live/law/rti-helper/',
    icon: '📋'
  },
  {
    id: 'know-your-law',
    title: 'Know Your Law India',
    category: 'law',
    description: 'Learn about Indian laws',
    url: 'https://100xsolutions.live/law/know-your-law/',
    icon: '⚖️'
  },
  {
    id: 'legal-awareness',
    title: 'Legal Awareness Decision Tree',
    category: 'law',
    description: 'Interactive legal decision tree',
    url: 'https://100xsolutions.live/law/legal-awareness/',
    icon: '🌳'
  },
  {
    id: 'police-guide',
    title: 'Police Interaction Guide India',
    category: 'law',
    description: 'Guide for police interactions in India',
    url: 'https://100xsolutions.live/law/police-guide/',
    icon: '👮'
  },
  {
    id: 'traffic-rights',
    title: 'Traffic Stop Rights & Fines Checker',
    category: 'law',
    description: 'Check traffic violation rights and fines',
    url: 'https://100xsolutions.live/law/traffic-rights/',
    icon: '🚗'
  },
  {
    id: 'case-timeline',
    title: 'Case Timeline Tool',
    category: 'law',
    description: 'Estimate legal case timelines',
    url: 'https://100xsolutions.live/law/case-timeline/',
    icon: '📅'
  },
  {
    id: 'consumer-complaint',
    title: 'Consumer Complaint Pathfinder',
    category: 'law',
    description: 'Navigate consumer complaints',
    url: 'https://100xsolutions.live/law/consumer-complaint/',
    icon: '🛒'
  },
  {
    id: 'student-rights',
    title: 'Student Rights & College Issue Resolver India',
    category: 'law',
    description: 'Student rights and college issue guidance',
    url: 'https://100xsolutions.live/law/student-rights/',
    icon: '🎓'
  },
  {
    id: 'senior-citizen',
    title: 'Senior Citizen Protection Guide',
    category: 'law',
    description: 'Protection guide for senior citizens',
    url: 'https://100xsolutions.live/law/senior-citizen/',
    icon: '👴'
  },
  {
    id: 'men-legal',
    title: 'Men Legal Protection Guide',
    category: 'law',
    description: 'Legal protection resources for men',
    url: 'https://100xsolutions.live/law/men-legal/',
    icon: '👨'
  },
  {
    id: 'office-trouble',
    title: 'Office Trouble Resolver',
    category: 'law',
    description: 'Resolve workplace issues',
    url: 'https://100xsolutions.live/law/office-trouble/',
    icon: '💼'
  },
  {
    id: 'scam-helper',
    title: 'Online Scam & Cyber Issue Helper',
    category: 'law',
    description: 'Help with online scams and cyber issues',
    url: 'https://100xsolutions.live/law/scam-helper/',
    icon: '🛡️'
  }
];

exports.handler = async function(req, res) {
  const { category, search, popular, trending } = req.query || {};
  
  let filteredTools = [...tools];
  
  // Filter by category
  if (category) {
    filteredTools = filteredTools.filter(t => 
      t.category.toLowerCase() === category.toLowerCase()
    );
  }
  
  // Search functionality
  if (search) {
    const searchLower = search.toLowerCase();
    filteredTools = filteredTools.filter(t => 
      t.title.toLowerCase().includes(searchLower) ||
      t.description.toLowerCase().includes(searchLower)
    );
  }
  
  // Popular tools (just return first 6)
  if (popular) {
    filteredTools = filteredTools.slice(0, 6);
  }
  
  // Trending tools (return tools with specific IDs)
  if (trending) {
    const trendingIds = ['placement-probability', 'youtube-revenue', 'rti-helper', 'traffic-rights'];
    filteredTools = tools.filter(t => trendingIds.includes(t.id));
  }
  
  res.json({
    tools: filteredTools,
    total: filteredTools.length,
    categories: [...new Set(tools.map(t => t.category))]
  });
};
