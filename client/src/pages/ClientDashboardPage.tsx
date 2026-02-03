import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "../firebase/config";
import { Search, Star, MapPin, Heart, LogOut } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";

interface Professional {
  id: string;
  name: string;
  type: string;
  rating: number;
  reviews: number;
  avatar?: string;
  location: string;
  price: string;
  services: string[];
}

export default function ClientDashboardPage() {
  const { userData, logout } = useAuth();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [loading, setLoading] = useState(true);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  useEffect(() => {
    const loadProfessionals = async () => {
      try {
        console.log("Carregando profissionais do Firestore...");
        const q = query(
          collection(db, "users"),
          where("userType", "==", "professional"),
        );
        const querySnapshot = await getDocs(q);

        const professionalsList: Professional[] = [];
        querySnapshot.forEach((doc) => {
          const data = doc.data();
          console.log("Profissional encontrado:", data);
          professionalsList.push({
            id: doc.id,
            name: data.name || "Profissional",
            type: data.professionalType || "Especialista",
            rating: 0,
            reviews: 0,
            location: data.phone || "Localização não informada",
            price: "A consultar",
            services: [],
          });
        });

        console.log("Profissionais carregados:", professionalsList);
        setProfessionals(professionalsList);
      } catch (error) {
        console.error("Erro ao carregar profissionais:", error);
      } finally {
        setLoading(false);
      }
    };

    loadProfessionals();
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error("Erro ao fazer logout:", error);
    }
  };

  const filteredProfessionals = professionals.filter(
    (prof) =>
      prof.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      prof.type.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50">
        <div className="absolute top-20 left-20 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-float"></div>
        <div className="absolute top-40 right-20 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-float animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-40 w-72 h-72 bg-accent-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-float animation-delay-4000"></div>
      </div>

      <div className="relative z-10 min-h-screen">
        {/* Header */}
        <div className="glass-card border-0 border-b border-white/20 rounded-none">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-purple-600 rounded-full flex items-center justify-center">
                  <Heart className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold gradient-text">
                    Bem-vinda, {userData?.name || "Cliente"}!
                  </h1>
                  <p className="text-gray-600">
                    Encontre os melhores profissionais
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowLogoutModal(true)}
                className="group inline-flex items-center px-4 py-2 bg-white/40 backdrop-blur-sm border border-white/30 rounded-xl text-gray-700 font-medium hover:bg-white/60 hover:shadow-lg transition-all duration-200"
              >
                <LogOut className="w-4 h-4 mr-2 group-hover:text-red-600 transition-colors" />
                Sair
              </button>
            </div>
          </div>
        </div>

        <div className="px-6 py-8">
          {/* Search Section */}
          <div className="glass-card p-8 mb-8">
            <h2 className="text-3xl font-bold gradient-text mb-6 text-center">
              Encontre seu Profissional de Beleza
            </h2>
            <div className="max-w-2xl mx-auto">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Buscar por nome ou tipo de profissional..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 bg-white/40 backdrop-blur-sm border border-white/30 rounded-xl text-gray-700 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Carregando profissionais...</p>
            </div>
          )}

          {/* Professionals Grid */}
          {!loading && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProfessionals.map((professional) => (
                <div
                  key={professional.id}
                  className="glass-card p-6 hover:transform hover:scale-105 transition-all duration-300"
                >
                  <div className="flex items-center space-x-4 mb-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-accent-500 to-orange-600 rounded-full flex items-center justify-center">
                      <Heart className="w-8 h-8 text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-gray-900">
                        {professional.name}
                      </h3>
                      <p className="text-gray-600">{professional.type}</p>
                      <div className="flex items-center text-yellow-500 text-sm">
                        <Star className="w-4 h-4 mr-1 fill-current" />
                        {professional.rating} ({professional.reviews}{" "}
                        avaliações)
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3 mb-4">
                    <div className="flex items-center text-gray-600 text-sm">
                      <MapPin className="w-4 h-4 mr-2" />
                      {professional.location}
                    </div>
                    <div className="text-gray-600 text-sm">
                      <span className="font-medium">Faixa de preço:</span>{" "}
                      {professional.price}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {professional.services.map((service, index) => (
                        <span
                          key={index}
                          className="px-2 py-1 bg-primary-100 text-primary-700 text-xs rounded-full"
                        >
                          {service}
                        </span>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={() => navigate(`/booking/${professional.id}`)}
                    className="w-full px-4 py-3 bg-gradient-to-r from-accent-500 to-orange-600 text-white rounded-xl font-medium hover:shadow-lg transition-all duration-200"
                  >
                    Agendar Horário
                  </button>
                </div>
              ))}
            </div>
          )}

          {!loading && filteredProfessionals.length === 0 && (
            <div className="text-center py-12">
              <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="w-12 h-12 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Nenhum profissional encontrado
              </h3>
              <p className="text-gray-600">
                Tente buscar com outros termos ou volte mais tarde.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Modal de Confirmação de Logout */}
      {showLogoutModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl transform transition-all">
            <div className="flex items-center justify-center mb-6">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
                <LogOut className="w-8 h-8 text-red-600" />
              </div>
            </div>

            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Sair da Conta
              </h2>
              <p className="text-gray-600">
                Tem certeza que deseja sair? Você precisará fazer login
                novamente para acessar sua conta.
              </p>
            </div>

            <div className="flex space-x-3">
              <button
                onClick={() => setShowLogoutModal(false)}
                className="flex-1 px-4 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleLogout}
                className="flex-1 px-4 py-3 bg-red-600 text-white rounded-xl font-medium hover:bg-red-700 transition-colors"
              >
                Sim, Sair
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
