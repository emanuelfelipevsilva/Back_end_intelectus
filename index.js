const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const multer = require('multer');
const app = express();

app.use(cors());
app.use(express.json());

// Conexão com XAMPP/MySQL — ajuste usuário/senha se necessário
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'dbintelectus'
});

db.connect(err => {
  if (err) {
    console.error('Erro de conexão MySQL:', err);
    process.exit(1);
  }
  console.log('MySQL conectado!');
});

/** Rotas de exemplo **/

// GET /questoes — lista todas as questões
app.get('/questoes', (req, res) => {
  db.query('SELECT * FROM questoes', (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'Erro ao buscar questões' });
    }
    res.json(results);
  });
});

// POST /usuarios — cria um usuário simples (senhas em texto: exemplo apenas)
// Em produção: use bcrypt para hash e validações
app.post('/usuarios', (req, res) => {
  const { nome, email, senha } = req.body;
  if (!email || !senha) return res.status(400).json({ error: 'email e senha são obrigatórios' });

  db.query(
    'INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)',
    [nome || '', email, senha],
    (err, result) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ error: 'Erro ao criar usuário' });
      }
      res.json({ id: result.insertId });
    }
  );
});

// Upload de material (cronograma)
const upload = multer({ dest: 'uploads/' });
app.post('/cronograma/upload/:dia', upload.single('arquivo'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Nenhum arquivo enviado' });

  // Aqui você pode salvar caminho no banco com referência ao dia/usuário
  res.json({ message: 'Arquivo enviado', filename: req.file.filename, originalname: req.file.originalname });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`API rodando na porta ${PORT}`));