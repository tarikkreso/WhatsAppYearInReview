import './style.css'
import { parseChat } from './parser.js'
import { analyzeChat } from './analytics.js'
import { initUI } from './ui.js'

// App State
const state = {
  step: 'upload', // upload, parsing, results
  chatData: null,
  stats: null
};

// Initialize App
initUI(state);
