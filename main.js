// Configuração da API Supabase
const SUPABASE_URL = 'https://srkofumgncjckxgskxww.supabase.co';
const SUPABASE_API_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNya29mdW1nbmNqY2t4Z3NreHd3Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NTkwODY1MiwiZXhwIjoyMDcxNDg0NjUyfQ.-R4FbSd-Kgs84MQCueUyIrmXQ1CWiA7mJOrhwor4bmE';

// Elementos DOM
const form = document.getElementById('leadForm');
const submitBtn = document.getElementById('submitBtn');
const loadingSpinner = document.getElementById('loadingSpinner');
const successMessage = document.getElementById('successMessage');
const errorMessage = document.getElementById('errorMessage');

// Campos do formulário
const nomeInput = document.getElementById('nome');
const dddInput = document.getElementById('ddd');
const telefoneInput = document.getElementById('telefone');

// Elementos de erro
const nomeError = document.getElementById('nome-error');
const dddError = document.getElementById('ddd-error');
const telefoneError = document.getElementById('telefone-error');

// Formatação e validação em tempo real
dddInput.addEventListener('input', function(e) {
  // Permite apenas números
  e.target.value = e.target.value.replace(/\D/g, '');
  
  // Validação do DDD
  if (e.target.value.length === 2) {
    const ddd = parseInt(e.target.value);
    if (ddd < 11 || ddd > 99) {
      showFieldError('ddd', 'DDD inválido');
    } else {
      hideFieldError('ddd');
    }
  } else if (e.target.value.length > 0) {
    showFieldError('ddd', 'DDD deve ter 2 dígitos');
  } else {
    hideFieldError('ddd');
  }
});

telefoneInput.addEventListener('input', function(e) {
  // Remove caracteres não numéricos
  let value = e.target.value.replace(/\D/g, '');
  
  // Formata o telefone
  if (value.length >= 5) {
    value = value.replace(/(\d{4,5})(\d{4})/, '$1-$2');
  }
  
  e.target.value = value;
  
  // Validação do telefone
  const cleanPhone = value.replace(/\D/g, '');
  if (cleanPhone.length === 8 || cleanPhone.length === 9) {
    hideFieldError('telefone');
  } else if (cleanPhone.length > 0) {
    showFieldError('telefone', 'Telefone deve ter 8 ou 9 dígitos');
  } else {
    hideFieldError('telefone');
  }
});

nomeInput.addEventListener('input', function(e) {
  if (e.target.value.trim().length >= 2) {
    hideFieldError('nome');
  } else if (e.target.value.length > 0) {
    showFieldError('nome', 'Nome deve ter pelo menos 2 caracteres');
  } else {
    hideFieldError('nome');
  }
});

// Funções de validação
function showFieldError(field, message) {
  const errorElement = document.getElementById(`${field}-error`);
  const inputElement = document.getElementById(field);
  
  errorElement.textContent = message;
  errorElement.classList.add('show');
  inputElement.style.borderColor = 'var(--error-color)';
}

function hideFieldError(field) {
  const errorElement = document.getElementById(`${field}-error`);
  const inputElement = document.getElementById(field);
  
  errorElement.classList.remove('show');
  inputElement.style.borderColor = 'var(--success-color)';
}

function hideAllMessages() {
  successMessage.classList.remove('show');
  errorMessage.classList.remove('show');
}

function validateForm() {
  let isValid = true;
  
  // Validar nome
  if (nomeInput.value.trim().length < 2) {
    showFieldError('nome', 'Nome é obrigatório e deve ter pelo menos 2 caracteres');
    isValid = false;
  }
  
  // Validar DDD
  const ddd = dddInput.value.trim();
  if (ddd.length !== 2 || parseInt(ddd) < 11 || parseInt(ddd) > 99) {
    showFieldError('ddd', 'DDD deve ter 2 dígitos válidos (11-99)');
    isValid = false;
  }
  
  // Validar telefone
  const cleanPhone = telefoneInput.value.replace(/\D/g, '');
  if (cleanPhone.length < 8 || cleanPhone.length > 9) {
    showFieldError('telefone', 'Telefone deve ter 8 ou 9 dígitos');
    isValid = false;
  }
  
  return isValid;
}

// Função para enviar dados para o Supabase
async function submitLead(leadData) {
  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/Leads`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': SUPABASE_API_KEY,
        'Authorization': `Bearer ${SUPABASE_API_KEY}`,
        'Prefer': 'return=minimal'
      },
      body: JSON.stringify(leadData)
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return true;
  } catch (error) {
    console.error('Erro ao enviar lead:', error);
    return false;
  }
}

// Manipulador de envio do formulário
form.addEventListener('submit', async function(e) {
  e.preventDefault();
  
  hideAllMessages();
  
  // Validar formulário
  if (!validateForm()) {
    return;
  }
  
  // Mostrar loading
  submitBtn.disabled = true;
  submitBtn.classList.add('loading');
  
  // Preparar dados
  const nome = nomeInput.value.trim();
  const ddd = dddInput.value.trim();
  const telefoneClean = telefoneInput.value.replace(/\D/g, '');
  const telefoneCompleto = `(${ddd}) ${telefoneClean}`;
  
  const leadData = {
    nome: nome,
    telefone: telefoneCompleto
  };
  
  // Enviar para Supabase
  const success = await submitLead(leadData);
  
  // Remover loading
  submitBtn.disabled = false;
  submitBtn.classList.remove('loading');
  
  if (success) {
    // Mostrar sucesso
    successMessage.classList.add('show');
    form.reset();
    
    // Resetar estilos dos campos
    [nomeInput, dddInput, telefoneInput].forEach(input => {
      input.style.borderColor = 'var(--border-color)';
    });
    
    // Esconder mensagem de sucesso após 5 segundos
    setTimeout(() => {
      successMessage.classList.remove('show');
    }, 5000);
  } else {
    // Mostrar erro
    errorMessage.classList.add('show');
    
    // Esconder mensagem de erro após 5 segundos
    setTimeout(() => {
      errorMessage.classList.remove('show');
    }, 5000);
  }
});

// Focus automático no próximo campo
dddInput.addEventListener('input', function(e) {
  if (e.target.value.length === 2) {
    telefoneInput.focus();
  }
});