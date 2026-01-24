const express = require('express');
const router = express.Router();

// Mock tools database
const tools = [
  {
    id: 1,
    name: 'Placement Probability Meter',
    category: 'Career',
    description: 'Calculate your chances of getting placed in top companies',
    url: '/tools/placement-probability',
    icon: 'graduation-cap',
    features: ['Skill assessment', 'Company matching', 'Probability calculation']
  },
  {
    id: 2,
    name: 'Career Switch Risk Calculator',
    category: 'Career',
    description: 'Assess the financial and career risks of switching paths',
    url: '/tools/career-switch-risk',
    icon: 'balance-scale',
    features: ['Financial impact', 'Career progression', 'Risk assessment']
  },
  {
    id: 3,
    name: 'Reality-Based Income Path Finder',
    category: 'Career',
    description: 'Find realistic income paths based on your skills and experience',
    url: '/tools/income-path-finder',
    icon: 'chart-line',
    features: ['Income projections', 'Skill gap analysis', 'Career recommendations']
  },
  {
    id: 4,
    name: 'Retail Investor Mistake Simulator',
    category: 'Finance',
    description: 'Understand common retail investor mistakes and their consequences',
    url: '/tools/investor-mistake-simulator',
    icon: 'chart-pie',
    features: ['Mistake scenarios', 'Financial impact', 'Learning insights']
  },
  {
    id: 5,
    name: 'Best Exchange Rate Today',
    category: 'Finance',
    description: 'Find the best exchange rates for your currency conversion',
    url: '/tools/exchange-rate',
    icon: 'exchange-alt',
    features: ['Real-time rates', 'Currency comparison', 'Conversion calculator']
  },
  {
    id: 6,
    name: 'Passive Income Tax Estimator',
    category: 'Finance',
    description: 'Calculate taxes on your passive income streams',
    url: '/tools/passive-income-tax',
    icon: 'calculator',
    features: ['Tax calculation', 'Income categorization', 'Estimation tools']
  },
  {
    id: 7,
    name: 'YouTube Revenue Calculator',
    category: 'YouTube',
    description: 'Estimate your potential YouTube revenue based on views and engagement',
    url: '/tools/youtube-revenue',
    icon: 'youtube',
    features: ['Revenue estimation', 'View count analysis', 'Engagement metrics']
  },
  {
    id: 8,
    name: 'YouTube Tags Generator',
    category: 'YouTube',
    description: 'Generate SEO-friendly tags for your YouTube videos',
    url: '/tools/youtube-tags',
    icon: 'tags',
    features: ['Keyword suggestions', 'SEO optimization', 'Tag generation']
  },
  {
    id: 9,
    name: 'Daily Food Plan Generator',
    category: 'Health',
    description: 'Generate personalized daily food plans based on your health goals',
    url: '/tools/food-plan-generator',
    icon: 'utensils',
    features: ['Personalized plans', 'Nutrition tracking', 'Goal-based recommendations']
  },
  {
    id: 10,
    name: 'Daily Health Risk Signal',
    category: 'Health',
    description: 'Get daily health risk assessments and recommendations',
    url: '/tools/health-risk-signal',
    icon: 'heartbeat',
    features: ['Risk assessment', 'Health tips', 'Prevention strategies']
  },
  {
    id: 11,
    name: 'Which Govt Office to Approach',
    category: 'Law',
    description: 'Find the correct government office for your issue',
    url: '/tools/govt-office-finder',
    icon: 'building',
    features: ['Office locator', 'Service finder', 'Contact information']
  },
  {
    id: 12,
    name: 'RTI Helper',
    category: 'Law',
    description: 'Assist with Right to Information applications',
    url: '/tools/rti-helper',
    icon: 'file-alt',
    features: ['Application guidance', 'Template creation', 'Step-by-step help']
  },
  {
    id: 13,
    name: 'Police Interaction Guide (India)',
    category: 'Law',
    description: 'Know your rights during police interactions',
    url: '/tools/police-interaction-guide',
    icon: 'shield-alt',
    features: ['Rights information', 'Procedures', 'Documentation tips']
  }
];

// Get all tools
router.get('/', (req, res) => {
  try {
    const { category, search } = req.query;
    
    let filteredTools = tools;
    
    // Filter by category
    if (category) {
      filteredTools = filteredTools.filter(tool => 
        tool.category.toLowerCase() === category.toLowerCase()
      );
    }
    
    // Search functionality
    if (search) {
      const searchTerm = search.toLowerCase();
      filteredTools = filteredTools.filter(tool => 
        tool.name.toLowerCase().includes(searchTerm) ||
        tool.description.toLowerCase().includes(searchTerm) ||
        tool.features.some(feature => 
          feature.toLowerCase().includes(searchTerm)
        )
      );
    }
    
    res.json({
      success: true,
      count: filteredTools.length,
      tools: filteredTools
    });
  } catch (error) {
    console.error('Tools fetch error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch tools' 
    });
  }
});

// Get single tool by ID
router.get('/:id', (req, res) => {
  try {
    const toolId = parseInt(req.params.id);
    const tool = tools.find(t => t.id === toolId);
    
    if (!tool) {
      return res.status(404).json({ 
        success: false, 
        error: 'Tool not found' 
      });
    }
    
    res.json({
      success: true,
      tool: tool
    });
  } catch (error) {
    console.error('Tool fetch error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch tool' 
    });
  }
});

// Get tools by category
router.get('/category/:category', (req, res) => {
  try {
    const category = req.params.category;
    const categoryTools = tools.filter(tool => 
      tool.category.toLowerCase() === category.toLowerCase()
    );
    
    res.json({
      success: true,
      category: category,
      count: categoryTools.length,
      tools: categoryTools
    });
  } catch (error) {
    console.error('Category tools fetch error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch tools by category' 
    });
  }
});

// Submit tool feedback
router.post('/:id/feedback', (req, res) => {
  try {
    const toolId = parseInt(req.params.id);
    const { rating, comment } = req.body;
    
    // Validate input
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ 
        success: false, 
        error: 'Rating must be between 1 and 5' 
      });
    }
    
    const tool = tools.find(t => t.id === toolId);
    if (!tool) {
      return res.status(404).json({ 
        success: false, 
        error: 'Tool not found' 
      });
    }
    
    // In production, save to database
    console.log(`Feedback for ${tool.name}: Rating ${rating}, Comment: ${comment}`);
    
    res.json({
      success: true,
      message: 'Feedback submitted successfully'
    });
  } catch (error) {
    console.error('Feedback submission error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to submit feedback' 
    });
  }
});

// Get popular tools
router.get('/popular', (req, res) => {
  try {
    // In production, this would be based on usage statistics
    const popularTools = tools.slice(0, 5);
    
    res.json({
      success: true,
      count: popularTools.length,
      tools: popularTools
    });
  } catch (error) {
    console.error('Popular tools fetch error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch popular tools' 
    });
  }
});

// Get trending tools
router.get('/trending', (req, res) => {
  try {
    // In production, this would be based on recent activity
    const trendingTools = tools.slice(-5).reverse();
    
    res.json({
      success: true,
      count: trendingTools.length,
      tools: trendingTools
    });
  } catch (error) {
    console.error('Trending tools fetch error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch trending tools' 
    });
  }
});

module.exports = router;