import React, { useState } from 'react';
import './App.css';
import { Label } from './components/ui/label';
import { Input } from './components/ui/input';
import { Button } from './components/ui/button';

function Formulario() {
  const [formData, setFormData] = useState({
    nome: '',
    cpf: '',
    email: '',
    celular: ''
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Função para validar CPF
  const validateCPF = (cpf) => {
    cpf = cpf.replace(/[^\d]/g, '');
    if (cpf.length !== 11) return false;
    
    // Verifica se todos os dígitos são iguais
    if (/^(\d)\1{10}$/.test(cpf)) return false;
    
    // Validação do CPF
    let sum = 0;
    for (let i = 0; i < 9; i++) {
      sum += parseInt(cpf.charAt(i)) * (10 - i);
    }
    let remainder = (sum * 10) % 11;
    if (remainder === 10 || remainder === 11) remainder = 0;
    if (remainder !== parseInt(cpf.charAt(9))) return false;
    
    sum = 0;
    for (let i = 0; i < 10; i++) {
      sum += parseInt(cpf.charAt(i)) * (11 - i);
    }
    remainder = (sum * 10) % 11;
    if (remainder === 10 || remainder === 11) remainder = 0;
    if (remainder !== parseInt(cpf.charAt(10))) return false;
    
    return true;
  };

  // Função para validar email
  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  // Função para validar celular
  const validateCelular = (celular) => {
    const celularRegex = /^\(\d{2}\)\s\d{4,5}-\d{4}$/;
    return celularRegex.test(celular);
  };

  // Função para formatar CPF
  const formatCPF = (value) => {
    const numbers = value.replace(/\D/g, '');
    return numbers.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  };

  // Função para formatar celular
  const formatCelular = (value) => {
    const numbers = value.replace(/\D/g, '');
    if (numbers.length <= 2) return numbers;
    if (numbers.length <= 6) return `(${numbers.slice(0, 2)}) ${numbers.slice(2)}`;
    if (numbers.length <= 10) return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 6)}-${numbers.slice(6)}`;
    return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7, 11)}`;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    let formattedValue = value;

    // Aplicar formatação específica
    if (name === 'cpf') {
      formattedValue = formatCPF(value);
    } else if (name === 'celular') {
      formattedValue = formatCelular(value);
    }

    setFormData(prev => ({
      ...prev,
      [name]: formattedValue
    }));

    // Limpar erro do campo quando o usuário começar a digitar
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    // Validar nome
    if (!formData.nome.trim()) {
      newErrors.nome = 'Nome é obrigatório';
    } else if (formData.nome.trim().length < 2) {
      newErrors.nome = 'Nome deve ter pelo menos 2 caracteres';
    }

    // Validar CPF
    if (!formData.cpf.trim()) {
      newErrors.cpf = 'CPF é obrigatório';
    } else if (!validateCPF(formData.cpf)) {
      newErrors.cpf = 'CPF inválido';
    }

    // Validar email
    if (!formData.email.trim()) {
      newErrors.email = 'Email é obrigatório';
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Email inválido';
    }

    // Validar celular
    if (!formData.celular.trim()) {
      newErrors.celular = 'Celular é obrigatório';
    } else if (!validateCelular(formData.celular)) {
      newErrors.celular = 'Celular inválido (formato: (00) 00000-0000)';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const saveToDatabase = async (data) => {
    try {
      const response = await fetch('http://localhost:3001/api/formulario', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data)
      });

      const result = await response.json();
      
      if (result.success) {
        return true;
      } else {
        console.error('Erro do servidor:', result.error);
        return false;
      }
    } catch (error) {
      console.error('Erro ao enviar dados para o servidor:', error);
      return false;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      // Salvar no banco de dados
      const saved = await saveToDatabase(formData);
      
      if (saved) {
        alert('Formulário enviado com sucesso! Os dados foram salvos no banco de dados.');
        
        // Limpar formulário
        setFormData({
          nome: '',
          cpf: '',
          email: '',
          celular: ''
        });
        setErrors({});
      } else {
        alert('Erro ao salvar os dados. Tente novamente.');
      }
    } catch (error) {
      console.error('Erro no envio:', error);
      alert('Erro no envio. Tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md mx-auto p-6 bg-white rounded-lg shadow-lg">
        <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="nome" className="text-sm font-medium text-gray-700">
            NOME*
          </Label>
          <Input
            id="nome"
            name="nome"
            type="text"
            required
            value={formData.nome}
            onChange={handleInputChange}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent ${
              errors.nome ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="Digite seu nome completo"
          />
          {errors.nome && (
            <p className="text-red-500 text-xs mt-1">{errors.nome}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="cpf" className="text-sm font-medium text-gray-700">
            CPF*
          </Label>
          <Input
            id="cpf"
            name="cpf"
            type="text"
            required
            value={formData.cpf}
            onChange={handleInputChange}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent ${
              errors.cpf ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="000.000.000-00"
          />
          {errors.cpf && (
            <p className="text-red-500 text-xs mt-1">{errors.cpf}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="email" className="text-sm font-medium text-gray-700">
            E-MAIL*
          </Label>
          <Input
            id="email"
            name="email"
            type="email"
            required
            value={formData.email}
            onChange={handleInputChange}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent ${
              errors.email ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="seu@email.com"
          />
          {errors.email && (
            <p className="text-red-500 text-xs mt-1">{errors.email}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="celular" className="text-sm font-medium text-gray-700">
            CELULAR*
          </Label>
          <Input
            id="celular"
            name="celular"
            type="tel"
            required
            value={formData.celular}
            onChange={handleInputChange}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent ${
              errors.celular ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="(00) 00000-0000"
          />
          {errors.celular && (
            <p className="text-red-500 text-xs mt-1">{errors.celular}</p>
          )}
        </div>

        <Button
          type="submit"
          disabled={isSubmitting}
          className={`w-full text-white font-bold py-3 px-4 rounded-md transition-colors duration-200 mt-6 ${
            isSubmitting 
              ? 'bg-gray-400 cursor-not-allowed' 
              : 'bg-amber-600 hover:bg-amber-700'
          }`}
        >
          {isSubmitting ? 'ENVIANDO...' : 'QUERO PARTICIPAR'}
        </Button>
      </form>

        <div className="mt-6 text-center text-xs text-gray-500 space-y-1">
          <p>APRECIE COM MODERAÇÃO</p>
          <p>EVENTO PARA MAIORES DE 18 ANOS</p>
        </div>
      </div>
    </div>
  );
}

export default Formulario;
