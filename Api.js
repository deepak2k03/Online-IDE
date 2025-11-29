// Api.js
const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');
const compiler = require('compilex');
const cors = require('cors');

const app = express();
const options = { stats: true };
compiler.init(options);

app.use(cors());
app.use(bodyParser.json());

// serve static files (index.html + this folder)
app.use(express.static(__dirname));

// small logger
app.use((req, res, next) => {
  console.log(new Date().toISOString(), req.method, req.url);
  next();
});

app.get('/', (req, res) => {
  compiler.flush(() => console.log('compilex temp files cleared'));
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.post('/compile', (req, res) => {
  const { code, input = '', lang } = req.body;
  if (!code || !lang) return res.status(400).json({ output: 'Missing code or lang' });

  try {
    if (lang === 'Cpp') {
      const env = { OS: 'windows', cmd: 'g++', options: { timeout: 20000 } };
      if (!input) compiler.compileCPP(env, code, data => res.json(data));
      else compiler.compileCPPWithInput(env, code, input, data => res.json(data));
    } else if (lang === 'Java') {
      const env = { OS: 'windows' };
      if (!input) compiler.compileJava(env, code, data => res.json(data));
      else compiler.compileJavaWithInput(env, code, input, data => res.json(data));
    } else { // Python
      const env = { OS: 'windows' };
      if (!input) compiler.compilePython(env, code, data => res.json(data));
      else compiler.compilePythonWithInput(env, code, input, data => res.json(data));
    }
  } catch (err) {
    console.error('Compile error:', err);
    res.status(500).json({ output: 'Server error during compilation' });
  }
});

const PORT = process.env.PORT || 8000;
app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
