import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Clock,
  User,
  Phone,
  Star,
  MapPin,
  ArrowLeft,
  Check,
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  doc,
  getDoc,
} from "firebase/firestore";
import { db } from "../firebase/config";

interface Service {
  id: string;
  name: string;
  duration: number;
  price: number;
  description: string;
}

interface Professional {
  id: string;
  name: string;
  type: string;
  rating: number;
  phone: string;
  location: string;
}

export default function BookingPage() {
  const { professionalId } = useParams();
  const navigate = useNavigate();
  const { currentUser, userData } = useAuth();
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [selectedService, setSelectedService] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [services, setServices] = useState<Service[]>([]);
  const [professional, setProfessional] = useState<Professional | null>(null);
  const [loading, setLoading] = useState(true);
  const [bookedTimes, setBookedTimes] = useState<string[]>([]);
  const [showSuccessNotification, setShowSuccessNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState("");
  const [workSchedule, setWorkSchedule] = useState({
    startTime: "08:00",
    endTime: "18:00",
    intervalMinutes: 30,
    workDays: ["monday", "tuesday", "wednesday", "thursday", "friday"],
  });

  // Carregar dados do profissional e serviços
  useEffect(() => {
    const loadData = async () => {
      if (!professionalId) return;

      try {
        console.log("Carregando dados do profissional:", professionalId);

        // Carregar dados do profissional
        const professionalDoc = await getDoc(doc(db, "users", professionalId));
        if (professionalDoc.exists()) {
          const data = professionalDoc.data();
          setProfessional({
            id: professionalDoc.id,
            name: data.name || "Profissional",
            type: data.professionalType || "Especialista",
            rating: 0,
            phone: data.phone || "",
            location: data.phone || "Localização não informada",
          });
          console.log("Profissional carregado:", data);
        }

        // Carregar serviços do profissional
        console.log("Carregando serviços do profissional...");
        const q = query(
          collection(db, "services"),
          where("professionalId", "==", professionalId),
        );
        const querySnapshot = await getDocs(q);

        const servicesList: Service[] = [];
        querySnapshot.forEach((doc) => {
          const data = doc.data();
          servicesList.push({
            id: doc.id,
            name: data.name,
            duration: data.duration,
            price: data.price,
            description: data.description,
          });
        });

        console.log("Serviços carregados:", servicesList);
        setServices(servicesList);
      } catch (error) {
        console.error("Erro ao carregar dados:", error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [professionalId]);

  // Carregar horários ocupados quando a data mudar
  useEffect(() => {
    const loadBookedTimes = async () => {
      if (!professionalId || !selectedDate) {
        setBookedTimes([]);
        return;
      }

      try {
        console.log("Carregando horários ocupados para:", selectedDate);

        const q = query(
          collection(db, "appointments"),
          where("professionalId", "==", professionalId),
          where("date", "==", selectedDate),
          where("status", "in", ["confirmed", "pending"]),
        );

        const querySnapshot = await getDocs(q);
        const booked: string[] = [];

        querySnapshot.forEach((doc) => {
          const data = doc.data();
          if (data.time) {
            booked.push(data.time);
          }
        });

        console.log("Horários ocupados:", booked);
        setBookedTimes(booked);
      } catch (error) {
        console.error("Erro ao carregar horários ocupados:", error);
        setBookedTimes([]);
      }
    };

    loadBookedTimes();
  }, [professionalId, selectedDate]);

  // Mostrar notificação de sucesso
  const showSuccessToast = (message: string) => {
    setNotificationMessage(message);
    setShowSuccessNotification(true);

    // Auto-fechar após 3 segundos
    setTimeout(() => {
      setShowSuccessNotification(false);
    }, 3000);
  };

  // Carregar horário de trabalho do profissional
  useEffect(() => {
    const loadWorkSchedule = async () => {
      if (!professionalId) return;

      try {
        console.log("Carregando horários do profissional:", professionalId);
        const scheduleDoc = await getDoc(
          doc(db, "workSchedules", professionalId),
        );

        if (scheduleDoc.exists()) {
          const data = scheduleDoc.data();
          setWorkSchedule({
            startTime: data.startTime || "08:00",
            endTime: data.endTime || "18:00",
            intervalMinutes: data.intervalMinutes || 30,
            workDays: data.workDays || [
              "monday",
              "tuesday",
              "wednesday",
              "thursday",
              "friday",
            ],
          });
          console.log("Horários carregados:", data);
        } else {
          console.log("Nenhum horário configurado, usando padrão");
        }
      } catch (error) {
        console.error("Erro ao carregar horários:", error);
      }
    };

    loadWorkSchedule();
  }, [professionalId]);

  // Gerar horários disponíveis baseado no horário do profissional
  const generateAvailableTimes = () => {
    const [startHour, startMinute] = workSchedule.startTime
      .split(":")
      .map(Number);
    const [endHour, endMinute] = workSchedule.endTime.split(":").map(Number);
    const interval = workSchedule.intervalMinutes;

    const times: string[] = [];
    let currentMinutes = startHour * 60 + startMinute;
    const endMinutes = endHour * 60 + endMinute;

    while (currentMinutes < endMinutes) {
      const hours = Math.floor(currentMinutes / 60);
      const minutes = currentMinutes % 60;
      const timeString = `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}`;
      times.push(timeString);
      currentMinutes += interval;
    }

    console.log("🕐 Horários gerados:", times);
    console.log(
      `📅 De ${workSchedule.startTime} até ${workSchedule.endTime} (${interval}min)`,
    );

    return times;
  };

  const availableTimes = generateAvailableTimes();

  // Verificar se horário está disponível
  const isTimeAvailable = (time: string) => {
    return !bookedTimes.includes(time);
  };

  // Verificar se horário está disponível e não passou
  const isTimeValid = (time: string, date: string) => {
    return isTimeAvailable(time) && !isTimeInPast(time, date);
  };

  // Verificar se horário já passou (apenas para hoje)
  const isTimeInPast = (time: string, date: string) => {
    const today = new Date().toISOString().split("T")[0];

    // Se não for hoje, permite qualquer horário
    if (date !== today) {
      return false;
    }

    // Se for hoje, verifica se horário já passou
    const now = new Date();
    const currentHours = now.getHours();
    const currentMinutes = now.getMinutes();
    const currentTimeInMinutes = currentHours * 60 + currentMinutes;

    const [timeHours, timeMinutes] = time.split(":").map(Number);
    const selectedTimeInMinutes = timeHours * 60 + timeMinutes;

    console.log(
      `Verificando horário: ${time} vs agora ${currentHours}:${currentMinutes}`,
    );
    console.log(
      `Tempo selecionado (min): ${selectedTimeInMinutes} vs tempo atual (min): ${currentTimeInMinutes}`,
    );

    return selectedTimeInMinutes < currentTimeInMinutes;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      alert("Faça login para agendar");
      navigate("/login");
      return;
    }

    if (!professionalId || !selectedService || !selectedDate || !selectedTime) {
      alert("Preencha todos os campos");
      return;
    }

    // Verificar se horário ainda está disponível
    if (!isTimeAvailable(selectedTime)) {
      alert("Este horário não está mais disponível. Por favor, escolha outro.");
      return;
    }

    // Verificar se horário já passou (apenas para hoje)
    if (isTimeInPast(selectedTime, selectedDate)) {
      alert("Este horário já passou! Por favor, escolha um horário futuro.");
      return;
    }

    setIsLoading(true);
    try {
      console.log("Salvando agendamento no Firestore...");

      // Buscar dados do serviço selecionado
      const selectedServiceData = services.find(
        (s) => s.id === selectedService,
      );
      if (!selectedServiceData) {
        throw new Error("Serviço não encontrado");
      }

      // Salvar agendamento no Firestore
      const appointmentData = {
        professionalId: professionalId,
        clientId: currentUser.uid,
        clientName: userData?.name || "Cliente",
        clientEmail: userData?.email || "",
        clientPhone: userData?.phone || "",
        serviceId: selectedService,
        serviceName: selectedServiceData.name,
        servicePrice: selectedServiceData.price,
        serviceDuration: selectedServiceData.duration,
        date: selectedDate,
        time: selectedTime,
        status: "pending",
        createdAt: new Date(),
      };

      const docRef = await addDoc(
        collection(db, "appointments"),
        appointmentData,
      );
      console.log("Agendamento salvo com ID:", docRef.id);

      // Mostrar notificação bonita
      showSuccessToast(
        "Agendamento solicitado! Aguarde aprovação do profissional.",
      );

      // Navegar após breve delay para ver notificação
      setTimeout(() => {
        navigate("/client");
      }, 1000);
    } catch (error) {
      console.error("Erro ao salvar agendamento:", error);
      alert("Erro ao realizar agendamento. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50">
        <div className="absolute top-20 left-20 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-float"></div>
        <div className="absolute top-40 right-20 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-float animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-40 w-72 h-72 bg-accent-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-float animation-delay-4000"></div>
      </div>

      <div className="relative z-10 min-h-screen py-12 px-4 sm:px-6 lg:px-8">
        {/* Botão Voltar */}
        <button
          onClick={() => navigate("/client")}
          className="absolute top-4 left-4 z-20 flex items-center space-x-2 px-4 py-2 bg-white/80 backdrop-blur-sm rounded-xl shadow-lg hover:bg-white transition-all duration-200 text-gray-700 hover:text-gray-900"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="font-medium">Voltar</span>
        </button>

        <div className="max-w-4xl mx-auto">
          {/* Loading State */}
          {loading && (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Carregando informações...</p>
            </div>
          )}

          {/* Professional Info */}
          {!loading && professional && (
            <div className="glass-card p-8 mb-8">
              <div className="flex flex-col md:flex-row items-center md:items-start space-y-4 md:space-y-0 md:space-x-6">
                <div className="w-24 h-24 bg-gradient-to-br from-primary-500 to-purple-600 rounded-full flex items-center justify-center">
                  <User className="w-12 h-12 text-white" />
                </div>
                <div className="flex-1 text-center md:text-left">
                  <h1 className="text-3xl font-bold gradient-text mb-2">
                    {professional.name}
                  </h1>
                  <p className="text-gray-600 text-lg mb-3">
                    {professional.type}
                  </p>
                  <div className="flex flex-col md:flex-row md:items-center space-y-2 md:space-y-0 md:space-x-6 text-sm">
                    <span className="flex items-center justify-center md:justify-start text-yellow-500">
                      <Star className="w-4 h-4 mr-1 fill-current" />
                      {professional.rating} (125 avaliações)
                    </span>
                    <span className="flex items-center justify-center md:justify-start text-gray-600">
                      <Phone className="w-4 h-4 mr-1" />
                      {professional.phone}
                    </span>
                    <span className="flex items-center justify-center md:justify-start text-gray-600">
                      <MapPin className="w-4 h-4 mr-1" />
                      {professional.location}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {!loading && professional && (
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Service Selection */}
              <div className="glass-card p-8">
                <h2 className="text-2xl font-bold gradient-text mb-6">
                  Escolha o Serviço
                </h2>
                {services.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Clock className="w-12 h-12 text-gray-400" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">
                      Nenhum serviço disponível
                    </h3>
                    <p className="text-gray-600">
                      Este profissional ainda não cadastrou nenhum serviço.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {services.map((service) => (
                      <label
                        key={service.id}
                        className={`p-4 border-2 rounded-xl cursor-pointer transition-all duration-200 ${
                          selectedService === service.id
                            ? "border-primary-500 bg-primary-50 shadow-lg transform scale-[1.02]"
                            : "border-gray-200 hover:border-gray-300 hover:bg-white/50"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-semibold text-gray-900">
                            {service.name}
                          </h3>
                          <span className="text-lg font-bold text-primary-600">
                            R$ {service.price.toFixed(2)}
                          </span>
                        </div>
                        <div className="flex items-center text-gray-600 text-sm mb-2">
                          <Clock className="w-4 h-4 mr-1" />
                          {service.duration} minutos
                        </div>
                        {service.description && (
                          <p className="text-gray-600 text-sm">
                            {service.description}
                          </p>
                        )}
                        <input
                          type="radio"
                          name="service"
                          value={service.id}
                          checked={selectedService === service.id}
                          onChange={(e) => setSelectedService(e.target.value)}
                          className="sr-only"
                        />
                      </label>
                    ))}
                  </div>
                )}
              </div>

              {/* Date Selection */}
              <div className="glass-card p-8">
                <h2 className="text-2xl font-bold gradient-text mb-6">
                  Escolha a Data
                </h2>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  min={new Date().toISOString().split("T")[0]}
                  className="w-full px-4 py-3 bg-white/40 backdrop-blur-sm border border-white/30 rounded-xl text-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>

              {/* Time Selection */}
              <div className="glass-card p-8">
                <h2 className="text-2xl font-bold gradient-text mb-6">
                  Escolha o Horário
                </h2>
                <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
                  {availableTimes.map((time) => {
                    const isBooked = !isTimeAvailable(time);
                    const isPast = isTimeInPast(time, selectedDate);
                    const isDisabled = isBooked || isPast;

                    return (
                      <button
                        key={time}
                        type="button"
                        onClick={() => !isDisabled && setSelectedTime(time)}
                        disabled={isDisabled}
                        className={`px-4 py-3 rounded-xl font-medium transition-all duration-200 ${
                          isBooked
                            ? "bg-gray-100 text-gray-400 cursor-not-allowed opacity-50 border-2 border-gray-200"
                            : isPast
                              ? "bg-red-50 text-red-400 cursor-not-allowed opacity-60 border-2 border-red-200"
                              : selectedTime === time
                                ? "bg-gradient-to-r from-primary-500 to-purple-600 text-white shadow-lg transform scale-[1.05]"
                                : "bg-white/40 backdrop-blur-sm border border-white/30 text-gray-700 hover:bg-white/60 hover:shadow-md"
                        }`}
                      >
                        {isBooked ? (
                          <span className="line-through">{time}</span>
                        ) : isPast ? (
                          <span className="line-through">{time}</span>
                        ) : (
                          time
                        )}
                      </button>
                    );
                  })}
                </div>
                {bookedTimes.length > 0 && (
                  <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <p className="text-sm text-yellow-800">
                      ⚠️ Horários riscados já estão agendados para esta data.
                    </p>
                  </div>
                )}
                {selectedDate === new Date().toISOString().split("T")[0] &&
                  availableTimes.some((time) =>
                    isTimeInPast(time, selectedDate),
                  ) && (
                    <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                      <p className="text-sm text-red-800">
                        ⏰ Horários em vermelho já passaram e não estão
                        disponíveis.
                      </p>
                    </div>
                  )}
              </div>

              {/* Submit Button */}
              <div className="flex justify-center">
                <button
                  type="submit"
                  disabled={
                    !selectedService ||
                    !selectedDate ||
                    !selectedTime ||
                    isLoading
                  }
                  className="px-12 py-4 bg-gradient-to-r from-primary-500 to-purple-600 text-white rounded-xl font-semibold text-lg hover:shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none"
                >
                  {isLoading ? "Agendando..." : "Confirmar Agendamento"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Notificação de Sucesso */}
      {showSuccessNotification && (
        <div className="fixed top-4 right-4 z-50 animate-pulse">
          <div className="bg-green-500 text-white px-6 py-4 rounded-xl shadow-2xl flex items-center space-x-3 min-w-[300px]">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                <Check className="w-5 h-5 text-white" />
              </div>
            </div>
            <div className="flex-1">
              <p className="font-medium">{notificationMessage}</p>
              <p className="text-sm text-green-100">
                Seu agendamento foi enviado para aprovação!
              </p>
            </div>
            <button
              onClick={() => setShowSuccessNotification(false)}
              className="flex-shrink-0 text-white/80 hover:text-white transition-colors"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
