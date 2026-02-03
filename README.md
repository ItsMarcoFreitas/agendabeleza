# Sistema de Agendamento para Profissionais da Beleza

Sistema completo para agendamento online voltado para profissionais do ramo feminino como manicures, cabeleireiras e maquiadoras.

## Funcionalidades

- 📅 Calendário interativo de agendamentos
- 👥 Cadastro de profissionais e clientes
- 💅 Catálogo de serviços personalizável
- 🔔 Notificações automáticas
- 📱 Interface responsiva
- 💳 Pagamentos integrados (futuro)

## Tecnologias

- **Frontend**: React + TypeScript + TailwindCSS
- **Backend**: Node.js + Express + TypeScript
- **Banco**: SQLite (dev) / PostgreSQL (prod)
- **Autenticação**: JWT
- **Calendário**: FullCalendar

## Instalação

```bash
# Instalar dependências
npm run install:all

# Iniciar desenvolvimento
npm run dev
```

## Estrutura

```
agendamento/
├── client/          # Frontend React
├── server/          # Backend Node.js
├── shared/          # Tipos compartilhados
└── docs/           # Documentação
```
