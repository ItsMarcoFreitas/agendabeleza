import { Link } from "react-router-dom";
import { Calendar, Users, Star, Sparkles, Heart, Crown } from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50">
        <div className="absolute top-20 left-20 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-float"></div>
        <div className="absolute top-40 right-20 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-float animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-40 w-72 h-72 bg-accent-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-float animation-delay-4000"></div>
      </div>

      {/* Navigation */}
      <header className="relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-purple-600 rounded-xl flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-2xl font-bold gradient-text">BelezaAgenda</h1>
            </div>
            <nav className="hidden md:flex items-center space-x-4">
              <Link to="/login" className="btn-secondary">
                Entrar
              </Link>
              <Link to="/register" className="btn-primary">
                Sou Cliente
              </Link>
              <Link
                to="/register-professional"
                className="btn-primary bg-gradient-to-r from-accent-600 to-orange-700 font-semibold shadow-lg"
              >
                Sou Profissional
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 px-4 sm:px-6 lg:px-8 py-20">
        <div className="max-w-7xl mx-auto text-center">
          <div className="inline-flex items-center px-4 py-2 bg-white/60 backdrop-blur-sm rounded-full mb-8">
            <Crown className="w-4 h-4 text-accent-500 mr-2" />
            <span className="text-sm font-medium text-gray-700">
              O melhor sistema de agendamentos do Brasil
            </span>
          </div>

          <h1 className="text-5xl md:text-7xl font-bold mb-6">
            <span className="gradient-text">Transforme sua beleza</span>
            <br />
            <span className="text-gray-900">em negócio</span>
          </h1>

          <p className="text-xl md:text-2xl text-gray-600 mb-12 max-w-4xl mx-auto leading-relaxed">
            Plataforma completa para profissionais da beleza gerenciarem
            agendamentos, clientes e crescerem seus negócios com inteligência e
            estilo.
          </p>

          <div className="flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-6">
            <Link
              to="/register"
              className="group relative px-8 py-4 bg-gradient-to-r from-primary-500 to-purple-600 text-white rounded-2xl font-bold text-lg shadow-2xl hover:shadow-3xl transform hover:scale-105 transition-all duration-300"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-primary-600 to-purple-700 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <span className="relative flex items-center">
                <Heart className="w-5 h-5 mr-2" />
                Quero Agendar
              </span>
            </Link>

            <Link
              to="/register-professional"
              className="group relative px-8 py-4 bg-gradient-to-r from-accent-500 to-orange-600 text-white rounded-2xl font-bold text-lg shadow-2xl hover:shadow-3xl transform hover:scale-105 transition-all duration-300"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-accent-600 to-orange-700 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <span className="relative flex items-center text-gray-800">
                <Star className="w-5 h-5 mr-2" />
                Sou Profissional
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="relative z-10 px-4 sm:px-6 lg:px-8 py-24">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              <span className="gradient-text">Tudo que você precisa</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Ferramentas inteligentes para elevar seu negócio a outro nível
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="group relative">
              <div className="absolute inset-0 bg-gradient-to-br from-primary-400 to-purple-500 rounded-3xl opacity-0 group-hover:opacity-10 transition-opacity duration-300"></div>
              <div className="relative glass-card p-8 hover:transform hover:scale-105 transition-all duration-300">
                <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-purple-600 rounded-2xl flex items-center justify-center mb-6">
                  <Calendar className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">
                  Calendário Mágico
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  Organize seus horários com visualização inteligente e
                  sincronização automática. Nunca mais perca um cliente!
                </p>
              </div>
            </div>

            <div className="group relative">
              <div className="absolute inset-0 bg-gradient-to-br from-accent-400 to-orange-500 rounded-3xl opacity-0 group-hover:opacity-10 transition-opacity duration-300"></div>
              <div className="relative glass-card p-8 hover:transform hover:scale-105 transition-all duration-300">
                <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-purple-600 rounded-2xl flex items-center justify-center mb-6">
                  <Users className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">
                  Clientes Felizes
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  Histórico completo, preferências e lembretes automáticos. Crie
                  conexões que duram!
                </p>
              </div>
            </div>

            <div className="group relative">
              <div className="absolute inset-0 bg-gradient-to-br from-pink-400 to-purple-500 rounded-3xl opacity-0 group-hover:opacity-10 transition-opacity duration-300"></div>
              <div className="relative glass-card p-8 hover:transform hover:scale-105 transition-all duration-300">
                <div className="w-16 h-16 bg-gradient-to-br from-pink-500 to-purple-600 rounded-2xl flex items-center justify-center mb-6">
                  <Star className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">
                  Brilhe Sempre
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  Catálogo de serviços, preços dinâmicos e avaliações. Mostre o
                  melhor do seu trabalho!
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="relative z-10 px-4 sm:px-6 lg:px-8 py-20">
        <div className="max-w-7xl mx-auto">
          <div className="glass-card p-12">
            <div className="grid md:grid-cols-4 gap-8 text-center">
              <div>
                <div className="text-4xl md:text-5xl font-bold gradient-text mb-2">
                  ✓
                </div>
                <div className="text-gray-600 font-medium">
                  Calendário Inteligente
                </div>
              </div>
              <div>
                <div className="text-4xl md:text-5xl font-bold gradient-text mb-2">
                  ✓
                </div>
                <div className="text-gray-600 font-medium">
                  Gestão de Clientes
                </div>
              </div>
              <div>
                <div className="text-4xl md:text-5xl font-bold gradient-text mb-2">
                  ✓
                </div>
                <div className="text-gray-600 font-medium">
                  Pagamentos Online
                </div>
              </div>
              <div>
                <div className="text-4xl md:text-5xl font-bold gradient-text mb-2">
                  ✓
                </div>
                <div className="text-gray-600 font-medium">Relatórios</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative z-10 px-4 sm:px-6 lg:px-8 py-24">
        <div className="max-w-4xl mx-auto text-center">
          <div className="glass-card p-12">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              <span className="gradient-text">Pronta para brilhar?</span>
            </h2>
            <p className="text-xl text-gray-600 mb-8">
              Junte-se a milhares de profissionais que transformaram suas
              carreiras com a BelezaAgenda
            </p>
            <div className="flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-6">
              <Link to="/register" className="btn-primary text-lg px-8 py-4">
                Começar Agora
              </Link>
              <Link
                to="/register-professional"
                className="btn-secondary text-lg px-8 py-4"
              >
                Ver Demonstração
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 bg-white/60 backdrop-blur-sm border-t border-white/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-2 mb-4">
              <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-purple-600 rounded-xl flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold gradient-text">
                BelezaAgenda
              </span>
            </div>
            <p className="text-gray-600">
              {" "}
              2024 BelezaAgenda. Feito com para profissionais da beleza.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
