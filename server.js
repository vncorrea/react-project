import express from 'express';
import sqlite3 from 'sqlite3';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('dist'));

// Configurar banco de dados SQLite
const db = new sqlite3.Database('./formulario.db', (err) => {
  if (err) {
    console.error('Erro ao conectar com o banco de dados:', err);
  } else {
    console.log('Conectado ao banco de dados SQLite');
    
    // Criar tabela se não existir
    db.run(`
      CREATE TABLE IF NOT EXISTS formularios (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome TEXT NOT NULL,
        cpf TEXT NOT NULL,
        email TEXT NOT NULL,
        celular TEXT NOT NULL,
        data_cadastro DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `, (err) => {
      if (err) {
        console.error('Erro ao criar tabela:', err);
      } else {
        console.log('Tabela formularios criada/verificada com sucesso');
      }
    });
  }
});

// Endpoint para salvar dados do formulário
app.post('/api/formulario', (req, res) => {
  try {
    const { nome, cpf, email, celular } = req.body;
    
    // Validar dados obrigatórios
    if (!nome || !cpf || !email || !celular) {
      return res.status(400).json({ 
        error: 'Todos os campos são obrigatórios',
        success: false 
      });
    }

    // Inserir dados no banco
    const stmt = db.prepare(`
      INSERT INTO formularios (nome, cpf, email, celular) 
      VALUES (?, ?, ?, ?)
    `);
    
    stmt.run([nome, cpf, email, celular], function(err) {
      if (err) {
        console.error('Erro ao inserir dados:', err);
        return res.status(500).json({ 
          error: 'Erro ao salvar no banco de dados',
          success: false 
        });
      }
      
      console.log(`Novo cadastro salvo com ID: ${this.lastID}`);
      res.json({ 
        success: true, 
        message: 'Cadastro realizado com sucesso!',
        id: this.lastID
      });
    });
    
    stmt.finalize();
    
  } catch (error) {
    console.error('Erro no endpoint /api/formulario:', error);
    res.status(500).json({ 
      error: 'Erro interno do servidor',
      success: false 
    });
  }
});

// Endpoint para listar todos os cadastros
app.get('/api/formularios', (req, res) => {
  try {
    db.all('SELECT * FROM formularios ORDER BY data_cadastro DESC', (err, rows) => {
      if (err) {
        console.error('Erro ao buscar dados:', err);
        return res.status(500).json({ 
          error: 'Erro ao buscar dados do banco',
          success: false 
        });
      }
      
      res.json({ 
        success: true, 
        data: rows,
        total: rows.length
      });
    });
  } catch (error) {
    console.error('Erro no endpoint /api/formularios:', error);
    res.status(500).json({ 
      error: 'Erro interno do servidor',
      success: false 
    });
  }
});

// Endpoint para deletar um cadastro
app.delete('/api/formulario/:id', (req, res) => {
  try {
    const { id } = req.params;
    
    db.run('DELETE FROM formularios WHERE id = ?', [id], function(err) {
      if (err) {
        console.error('Erro ao deletar:', err);
        return res.status(500).json({ 
          error: 'Erro ao deletar do banco de dados',
          success: false 
        });
      }
      
      if (this.changes === 0) {
        return res.status(404).json({ 
          error: 'Cadastro não encontrado',
          success: false 
        });
      }
      
      console.log(`Cadastro ${id} deletado com sucesso`);
      res.json({ 
        success: true, 
        message: 'Cadastro deletado com sucesso!'
      });
    });
  } catch (error) {
    console.error('Erro no endpoint DELETE /api/formulario:', error);
    res.status(500).json({ 
      error: 'Erro interno do servidor',
      success: false 
    });
  }
});

// Servir a aplicação React
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando na porta ${PORT}`);
  console.log(`📊 API disponível em: http://localhost:${PORT}/api`);
  console.log(`🌐 Aplicação disponível em: http://localhost:${PORT}`);
});

// Fechar banco de dados quando o servidor for encerrado
process.on('SIGINT', () => {
  console.log('\n🛑 Encerrando servidor...');
  db.close((err) => {
    if (err) {
      console.error('Erro ao fechar banco de dados:', err);
    } else {
      console.log('✅ Banco de dados fechado com sucesso');
    }
    process.exit(0);
  });
});