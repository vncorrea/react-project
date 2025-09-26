import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from './components/ui/button';
import * as XLSX from 'xlsx';

function ViewData() {
  const navigate = useNavigate();
  const [cadastros, setCadastros] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchCadastros = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:3001/api/formularios');
      const result = await response.json();
      
      if (result.success) {
        setCadastros(result.data);
        setError('');
      } else {
        setError('Erro ao carregar dados: ' + result.error);
      }
    } catch (err) {
      setError('Erro de conexão: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const deleteCadastro = async (id) => {
    if (!confirm('Tem certeza que deseja deletar este cadastro?')) {
      return;
    }

    try {
      const response = await fetch(`http://localhost:3001/api/formulario/${id}`, {
        method: 'DELETE'
      });
      
      const result = await response.json();
      
      if (result.success) {
        alert('Cadastro deletado com sucesso!');
        fetchCadastros(); // Recarregar lista
      } else {
        alert('Erro ao deletar: ' + result.error);
      }
    } catch (err) {
      alert('Erro ao deletar: ' + err.message);
    }
  };

  const exportToExcel = () => {
    if (cadastros.length === 0) {
      alert('Não há dados para exportar!');
      return;
    }

    try {
      // Preparar dados para o Excel
      const excelData = cadastros.map(cadastro => ({
        'ID': cadastro.id,
        'Nome': cadastro.nome,
        'CPF': cadastro.cpf,
        'Email': cadastro.email,
        'Celular': cadastro.celular,
        'Data/Hora': new Date(cadastro.data_cadastro).toLocaleString('pt-BR')
      }));

      // Criar workbook
      const workbook = XLSX.utils.book_new();
      
      // Criar planilha
      const worksheet = XLSX.utils.json_to_sheet(excelData);
      
      // Adicionar planilha ao workbook
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Cadastros');
      
      // Gerar arquivo Excel e fazer download
      const fileName = `cadastros_${new Date().toISOString().split('T')[0]}.xlsx`;
      XLSX.writeFile(workbook, fileName);
      
      alert('Arquivo Excel exportado com sucesso!');
    } catch (error) {
      console.error('Erro ao exportar Excel:', error);
      alert('Erro ao exportar arquivo Excel. Tente novamente.');
    }
  };

  useEffect(() => {
    fetchCadastros();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando dados...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
        <div className="bg-white p-6 rounded-lg shadow-lg max-w-md w-full text-center">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">Erro</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <Button 
            onClick={fetchCadastros}
            className="bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded"
          >
            Tentar Novamente
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold text-gray-800">
              📊 Cadastros do Formulário
            </h1>
            <div className="flex gap-2">
              <Button 
                onClick={exportToExcel}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded"
              >
                📊 Exportar Excel
              </Button>
              <Button 
                onClick={fetchCadastros}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
              >
                🔄 Atualizar
              </Button>
              <Button 
                onClick={() => navigate('/')}
                className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded"
              >
                ← Voltar ao Formulário
              </Button>
            </div>
          </div>

          {cadastros.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-gray-400 text-6xl mb-4">📝</div>
              <h3 className="text-xl font-semibold text-gray-600 mb-2">
                Nenhum cadastro encontrado
              </h3>
              <p className="text-gray-500 mb-4">
                Ainda não há dados salvos no banco de dados.
              </p>
              <Button 
                onClick={() => navigate('/')}
                className="bg-amber-600 hover:bg-amber-700 text-white px-6 py-3 rounded"
              >
                Fazer Primeiro Cadastro
              </Button>
            </div>
          ) : (
            <>
              <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-green-800">
                  <strong>Total de cadastros:</strong> {cadastros.length}
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full border-collapse border border-gray-300">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="border border-gray-300 px-4 py-2 text-left">ID</th>
                      <th className="border border-gray-300 px-4 py-2 text-left">Nome</th>
                      <th className="border border-gray-300 px-4 py-2 text-left">CPF</th>
                      <th className="border border-gray-300 px-4 py-2 text-left">Email</th>
                      <th className="border border-gray-300 px-4 py-2 text-left">Celular</th>
                      <th className="border border-gray-300 px-4 py-2 text-left">Data/Hora</th>
                      <th className="border border-gray-300 px-4 py-2 text-center">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cadastros.map((cadastro) => (
                      <tr key={cadastro.id} className="hover:bg-gray-50">
                        <td className="border border-gray-300 px-4 py-2 font-mono text-sm">
                          #{cadastro.id}
                        </td>
                        <td className="border border-gray-300 px-4 py-2 font-medium">
                          {cadastro.nome}
                        </td>
                        <td className="border border-gray-300 px-4 py-2 font-mono">
                          {cadastro.cpf}
                        </td>
                        <td className="border border-gray-300 px-4 py-2">
                          {cadastro.email}
                        </td>
                        <td className="border border-gray-300 px-4 py-2 font-mono">
                          {cadastro.celular}
                        </td>
                        <td className="border border-gray-300 px-4 py-2 text-sm text-gray-600">
                          {new Date(cadastro.data_cadastro).toLocaleString('pt-BR')}
                        </td>
                        <td className="border border-gray-300 px-4 py-2 text-center">
                          <Button
                            onClick={() => deleteCadastro(cadastro.id)}
                            className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-sm"
                          >
                            🗑️ Deletar
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default ViewData;
