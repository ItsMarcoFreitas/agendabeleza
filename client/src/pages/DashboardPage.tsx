import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  collection,
  addDoc,
  getDocs,
  doc,
  getDoc,
  updateDoc,
  query,
  where,
  setDoc,
} from "firebase/firestore";
import { db } from "../firebase/config";
import { useAuth } from "../contexts/AuthContext";
import ManualBookingModal from "../components/ManualBookingModal";
import {
  Calendar,
  Users,
  DollarSign,
  Clock,
  Plus,
  Search,
  Edit,
  Trash2,
  UserCheck,
  LogOut,
  RefreshCw,
  X,
  AlertCircle,
  TrendingUp,
  Star,
  Scissors,
} from "lucide-react";

interface Appointment {
  id: string;
  clientName: string;
  serviceName: string;
  time: string;
  date: string;
  status: "confirmed" | "pending" | "cancelled";
  clientPhone: string;
  servicePrice: number;
}

interface Service {
  id: string;
  name: string;
  duration: number;
  price: number;
  description: string;
}

interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  totalAppointments: number;
  lastAppointment: string;
  favoriteService?: string;
  lastVisit?: string;
}

export default function DashboardPage() {
  const { userData, logout } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");
  const [showServiceModal, setShowServiceModal] = useState(false);
  const [services, setServices] = useState<Service[]>([]);
  const [loadingServices, setLoadingServices] = useState(true);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [appointmentToCancel, setAppointmentToCancel] = useState<string | null>(
    null,
  );
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [appointmentToReject, setAppointmentToReject] = useState<string | null>(
    null,
  );
  const [showManualBookingModal, setShowManualBookingModal] = useState(false);
  const [showSuccessNotification, setShowSuccessNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState("");
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [workSchedule, setWorkSchedule] = useState({
    startTime: "08:00",
    endTime: "18:00",
    intervalMinutes: 30,
    workDays: ["monday", "tuesday", "wednesday", "thursday", "friday"], // Seg-Sex
  });
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [newService, setNewService] = useState({
    name: "",
    duration: 30,
    price: 0,
    description: "",
  });

  // Carregar configuração de horários do Firestore
  useEffect(() => {
    const loadWorkSchedule = async () => {
      if (!userData?.uid) return;

      try {
        console.log("Carregando configuração de horários...");
        const scheduleDoc = await getDoc(
          doc(db, "workSchedules", userData.uid),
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
  }, [userData?.uid]);

  // Carregar serviços do Firestore
  useEffect(() => {
    const loadServices = async () => {
      if (!userData?.uid) return;

      try {
        console.log("Carregando serviços do Firestore...");
        const q = query(
          collection(db, "services"),
          where("professionalId", "==", userData.uid),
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
        console.error("Erro ao carregar serviços:", error);
      } finally {
        setLoadingServices(false);
      }
    };

    loadServices();
  }, [userData?.uid]);

  // Carregar agendamentos do Firestore
  useEffect(() => {
    const loadAppointments = async () => {
      if (!userData?.uid) return;

      try {
        console.log("Carregando agendamentos do Firestore...");
        const q = query(
          collection(db, "appointments"),
          where("professionalId", "==", userData.uid),
        );
        const querySnapshot = await getDocs(q);

        const appointmentsList: Appointment[] = [];
        querySnapshot.forEach((doc) => {
          const data = doc.data();
          appointmentsList.push({
            id: doc.id,
            clientName: data.clientName || "Cliente",
            serviceName: data.serviceName || "Serviço",
            time: data.time || "",
            date: data.date || "",
            status: data.status || "confirmed",
            clientPhone: data.clientPhone || "",
            servicePrice: data.servicePrice || 0,
          });
        });

        console.log("Agendamentos carregados:", appointmentsList);
        setAppointments(appointmentsList);
      } catch (error) {
        console.error("Erro ao carregar agendamentos:", error);
      }
    };

    loadAppointments();

    // Atualizar a cada 30 segundos
    const interval = setInterval(loadAppointments, 30000);

    return () => clearInterval(interval);
  }, [userData?.uid]);

  // Função para cancelar agendamento
  const cancelAppointment = async (appointmentId: string) => {
    if (!userData?.uid) return;

    // Abrir modal de confirmação
    setAppointmentToCancel(appointmentId);
    setShowCancelModal(true);
  };

  // Mostrar notificação de sucesso
  const showSuccessToast = (message: string) => {
    setNotificationMessage(message);
    setShowSuccessNotification(true);

    // Auto-fechar após 3 segundos
    setTimeout(() => {
      setShowSuccessNotification(false);
    }, 3000);
  };

  // Confirmar cancelamento
  const confirmCancelAppointment = async () => {
    if (!appointmentToCancel || !userData?.uid) return;

    try {
      console.log("🚫 Cancelando agendamento:", appointmentToCancel);

      const appointmentRef = doc(db, "appointments", appointmentToCancel);
      await updateDoc(appointmentRef, {
        status: "cancelled",
        cancelledAt: new Date(),
        cancelledBy:
          userData.userType === "professional" ? "professional" : "client",
      });

      console.log("✅ Agendamento cancelado com sucesso");

      // Atualizar lista local
      setAppointments((prev) =>
        prev.map((apt) =>
          apt.id === appointmentToCancel
            ? { ...apt, status: "cancelled" as const }
            : apt,
        ),
      );

      // Fechar modal
      setShowCancelModal(false);
      setAppointmentToCancel(null);

      // Mostrar notificação bonita
      showSuccessToast("Agendamento cancelado com sucesso!");
    } catch (error) {
      console.error("❌ Erro ao cancelar agendamento:", error);
      alert("Erro ao cancelar agendamento. Tente novamente.");
    }
  };

  // Aprovar agendamento
  const approveAppointment = async (appointmentId: string) => {
    if (!userData?.uid) return;

    try {
      console.log("✅ Aprovando agendamento:", appointmentId);

      // Buscar dados completos do agendamento
      const appointmentRef = doc(db, "appointments", appointmentId);
      const appointmentSnap = await getDoc(appointmentRef);
      const appointmentData = appointmentSnap.data();

      // Atualizar status no Firestore
      await updateDoc(appointmentRef, {
        status: "confirmed",
        approvedAt: new Date(),
        approvedBy: "professional",
      });

      console.log("✅ Agendamento aprovado com sucesso");

      // Enviar notificação WhatsApp
      if (appointmentData?.clientPhone) {
        await sendWhatsAppNotification(appointmentData);
      }

      // Atualizar lista local
      setAppointments((prev) =>
        prev.map((apt) =>
          apt.id === appointmentId
            ? { ...apt, status: "confirmed" as const }
            : apt,
        ),
      );

      // Mostrar notificação bonita
      showSuccessToast("Agendamento aprovado e cliente notificado!");
    } catch (error) {
      console.error("❌ Erro ao aprovar agendamento:", error);
      alert("Erro ao aprovar agendamento. Tente novamente.");
    }
  };

  // Enviar mensagem WhatsApp para contato direto
  const sendWhatsAppMessage = (appointment: any) => {
    try {
      const phoneNumber = appointment.clientPhone.replace(/\D/g, "");
      const whatsappUrl = `https://wa.me/55${phoneNumber}`;

      window.open(whatsappUrl, "_blank");
      console.log(" Contato WhatsApp iniciado:", whatsappUrl);
    } catch (error) {
      console.error(" Erro ao abrir WhatsApp:", error);
    }
  };

  // Enviar notificação WhatsApp (Deep Link otimizado)
  const sendWhatsAppNotification = async (appointmentData: any) => {
    try {
      const message =
        `*Agendamento Confirmado!*\n\n` +
        `Olá, ${appointmentData.clientName}!\n\n` +
        `Seu agendamento foi *confirmado*:\n` +
        `Data: ${formatDate(appointmentData.date)}\n` +
        `Horário: ${appointmentData.time}\n` +
        `Serviço: ${appointmentData.serviceName}\n\n` +
        `Por favor, chegue 10 minutos antes.\n` +
        `Qualquer dúvida, entre em contato!\n\n` +
        `*BelezaAgenda*`;

      const phoneNumber = appointmentData.clientPhone.replace(/\D/g, "");
      const whatsappUrl = `https://wa.me/55${phoneNumber}?text=${encodeURIComponent(message)}`;

      // Abrir WhatsApp em nova janela
      window.open(whatsappUrl, "_blank", "width=800,height=600");

      // Mostrar feedback visual
      showSuccessToast(
        "WhatsApp aberto! Clique em 'Enviar' para notificar o cliente.",
      );

      console.log("📱 Notificação WhatsApp preparada:", whatsappUrl);
    } catch (error) {
      console.error("❌ Erro ao preparar WhatsApp:", error);
      // Fallback: abre WhatsApp sem mensagem
      const phoneNumber = appointmentData.clientPhone.replace(/\D/g, "");
      window.open(`https://wa.me/55${phoneNumber}`, "_blank");
    }
  };

  // Formatar data para exibição
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  // Rejeitar agendamento
  const rejectAppointment = async (appointmentId: string) => {
    if (!userData?.uid) return;

    // Abrir modal de confirmação
    setAppointmentToReject(appointmentId);
    setShowRejectModal(true);
  };

  // Confirmar rejeição
  const confirmRejectAppointment = async () => {
    if (!appointmentToReject || !userData?.uid) return;

    try {
      console.log("❌ Rejeitando agendamento:", appointmentToReject);

      const appointmentRef = doc(db, "appointments", appointmentToReject);
      await updateDoc(appointmentRef, {
        status: "cancelled",
        rejectedAt: new Date(),
        rejectedBy: "professional",
        rejectionReason: "Rejeitado pelo profissional",
      });

      console.log("❌ Agendamento rejeitado com sucesso");

      // Atualizar lista local
      setAppointments((prev) =>
        prev.map((apt) =>
          apt.id === appointmentToReject
            ? { ...apt, status: "cancelled" as const }
            : apt,
        ),
      );

      // Fechar modal
      setShowRejectModal(false);
      setAppointmentToReject(null);

      // Mostrar notificação bonita
      showSuccessToast("Agendamento rejeitado com sucesso!");
    } catch (error) {
      console.error("❌ Erro ao rejeitar agendamento:", error);
      alert("Erro ao rejeitar agendamento. Tente novamente.");
    }
  };

  // Fechar modal de rejeição
  const closeRejectModal = () => {
    setShowRejectModal(false);
    setAppointmentToReject(null);
  };
  const closeCancelModal = () => {
    setShowCancelModal(false);
    setAppointmentToCancel(null);
  };

  // Função para atualizar manualmente
  const refreshAppointments = async () => {
    if (!userData?.uid) {
      console.log(" userData.uid não encontrado");
      return;
    }

    console.log(" Iniciando atualização manual de agendamentos...");
    console.log(" Professional ID:", userData.uid);

    try {
      const q = query(
        collection(db, "appointments"),
        where("professionalId", "==", userData.uid),
      );

      console.log(" Executando query no Firestore...");
      const querySnapshot = await getDocs(q);
      console.log(
        " Query executada, documentos encontrados:",
        querySnapshot.size,
      );

      const appointmentsList: Appointment[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        console.log(` Documento ${doc.id}:`, data);
        appointmentsList.push({
          id: doc.id,
          clientName: data.clientName || "Cliente",
          serviceName: data.serviceName || "Serviço",
          time: data.time || "",
          date: data.date || "",
          status: data.status || "confirmed",
          clientPhone: data.clientPhone || "",
          servicePrice: data.servicePrice || 0,
        });
      });

      console.log(" Agendamentos processados:", appointmentsList);
      console.log(" Atualizando estado appointments...");
      setAppointments(appointmentsList);

      // Forçar re-renderização
      setRenderKey((prev) => prev + 1);

      console.log(" Atualização concluída!");
    } catch (error) {
      console.error(" Erro ao atualizar agendamentos:", error);
    }
  };

  // Debug logs
  console.log("Dashboard - userData:", userData);
  console.log(
    "Dashboard - loading state:",
    userData === null ? "loading" : "loaded",
  );

  // Show loading state
  if (!userData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando dashboard...</p>
        </div>
      </div>
    );
  }

  // Obter clientes recentes do mês atual
  const getRecentClients = () => {
    // Filtrar agendamentos do mês atual
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const monthlyAppointments = appointments.filter((apt) => {
      const aptDate = new Date(apt.date);
      return (
        aptDate.getMonth() === currentMonth &&
        aptDate.getFullYear() === currentYear
      );
    });

    // Agrupar agendamentos por cliente (apenas do mês atual)
    const clientsMap = new Map<string, Client>();

    monthlyAppointments.forEach((apt) => {
      const existingClient = clientsMap.get(apt.clientName);

      if (existingClient) {
        // Atualizar cliente existente
        existingClient.totalAppointments += 1;
        if (apt.date > (existingClient.lastVisit || "")) {
          existingClient.lastVisit = apt.date;
          existingClient.favoriteService = apt.serviceName;
        }
      } else {
        // Criar novo cliente
        const newClient: Client = {
          id: apt.clientName, // Usar nome como ID temporário
          name: apt.clientName,
          email: apt.clientPhone || "", // Usar phone como email temporário
          phone: apt.clientPhone || "",
          totalAppointments: 1,
          lastAppointment: apt.date,
          favoriteService: apt.serviceName,
          lastVisit: apt.date,
        };
        clientsMap.set(apt.clientName, newClient);
      }
    });

    // Converter para array e ordenar por última visita
    const clientsArray = Array.from(clientsMap.values());
    const sortedClients = clientsArray.sort(
      (a, b) =>
        new Date(b.lastVisit || "").getTime() -
        new Date(a.lastVisit || "").getTime(),
    );

    console.log("� Clientes recentes do mês:", sortedClients);
    return sortedClients.slice(0, 3); // Mostrar apenas 3 mais recentes do mês
  };

  // Filtrar agendamentos de hoje (apenas confirmados)
  const getTodayAppointments = () => {
    const today = new Date().toISOString().split("T")[0];
    console.log("Data de hoje (formato YYYY-MM-DD):", today);
    console.log("Todos os agendamentos:", appointments);

    const todayApts = appointments.filter((apt) => {
      console.log(
        `Comparando: ${apt.date} com ${today} | Status: ${apt.status}`,
        apt.date === today && apt.status === "confirmed",
      );
      return apt.date === today && apt.status === "confirmed";
    });

    console.log("Agendamentos de hoje (confirmados):", todayApts);
    console.log(
      "Quantidade de agendamentos de hoje (confirmados):",
      todayApts.length,
    );
    return todayApts;
  };

  // Contar agendamentos confirmados do mês atual
  const getActiveClients = () => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    // Filtrar agendamentos do mês atual e confirmados
    const monthlyConfirmedAppointments = appointments.filter((apt) => {
      const aptDate = new Date(apt.date);
      const isCurrentMonth =
        aptDate.getMonth() === currentMonth &&
        aptDate.getFullYear() === currentYear;
      const isConfirmed = apt.status === "confirmed";

      return isCurrentMonth && isConfirmed;
    });

    // Retornar quantidade de agendamentos confirmados
    const totalConfirmed = monthlyConfirmedAppointments.length;
    return totalConfirmed;
  };

  // Contar agendamentos pendentes
  const getPendingAppointments = () => {
    const pendingAppointments = appointments.filter(
      (apt) => apt.status === "pending",
    );
    return pendingAppointments;
  };

  // Calcular faturamento do mês (apenas agendamentos confirmados)
  const getMonthlyRevenue = () => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const monthlyConfirmedAppointments = appointments.filter((apt) => {
      const aptDate = new Date(apt.date);
      const isCurrentMonth =
        aptDate.getMonth() === currentMonth &&
        aptDate.getFullYear() === currentYear;
      const isConfirmed = apt.status === "confirmed";

      return isCurrentMonth && isConfirmed;
    });

    const totalRevenue = monthlyConfirmedAppointments.reduce((total, apt) => {
      return total + apt.servicePrice;
    }, 0);

    return totalRevenue;
  };

  // Formatar horário de atendimento para exibição
  const getWorkScheduleDisplay = () => {
    const dayNames = {
      monday: "Segunda",
      tuesday: "Terça",
      wednesday: "Quarta",
      thursday: "Quinta",
      friday: "Sexta",
      saturday: "Sábado",
      sunday: "Domingo",
    };

    const selectedDays = workSchedule.workDays.map(
      (day) => dayNames[day as keyof typeof dayNames],
    );

    // Formatar dias de trabalho
    if (
      selectedDays.length === 5 &&
      workSchedule.workDays.includes("monday") &&
      workSchedule.workDays.includes("friday") &&
      !workSchedule.workDays.includes("saturday") &&
      !workSchedule.workDays.includes("sunday")
    ) {
      return "Segunda a Sexta";
    } else if (selectedDays.length === 7) {
      return "Todos os dias";
    } else if (
      selectedDays.length === 2 &&
      workSchedule.workDays.includes("saturday") &&
      workSchedule.workDays.includes("sunday")
    ) {
      return "Fim de semana";
    } else {
      return (
        selectedDays.slice(0, 3).join(", ") +
        (selectedDays.length > 3 ? "..." : "")
      );
    }
  };

  // Ordenar agendamentos: pendentes primeiro, confirmados em segundo, cancelados por último
  const getSortedAppointments = () => {
    // Filtrar apenas últimos 30 dias (exceto pendentes)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const pending = appointments.filter((apt) => apt.status === "pending");
    const confirmed = appointments.filter((apt) => apt.status === "confirmed");
    const cancelled = appointments.filter((apt) => {
      if (apt.status === "cancelled") {
        const aptDate = new Date(apt.date);
        return aptDate >= thirtyDaysAgo; // Apenas cancelados dos últimos 30 dias
      }
      return false;
    });

    return [...pending, ...confirmed, ...cancelled];
  };

  const stats = [
    {
      label: "Agendamentos Hoje",
      value: getTodayAppointments().length.toString(),
      icon: Calendar,
      gradient: "from-blue-500 to-blue-600",
    },
    {
      label: "Agendamentos Confirmados",
      value: getActiveClients().toString(),
      icon: Users,
      gradient: "from-green-500 to-green-600",
    },
    {
      label: "Faturamento Mês",
      value: `R$ ${getMonthlyRevenue().toFixed(2)}`,
      icon: DollarSign,
      gradient: "from-yellow-500 to-orange-600",
    },
    {
      label: "Horário de Atendimento",
      value: `${workSchedule.startTime} - ${workSchedule.endTime}`,
      subtitle: getWorkScheduleDisplay(),
      icon: Clock,
      gradient: "from-purple-500 to-purple-600",
    },
  ];

  // Estado para forçar re-renderização (mantido oculto para funcionamento)
  const [renderKey, setRenderKey] = useState(0);
  const [forceUpdate, setForceUpdate] = useState(0);

  // Atualizar renderKey quando appointments mudar (mantido oculto)
  useEffect(() => {
    setRenderKey((prev) => prev + 1);
    setForceUpdate((prev) => prev + 1);
  }, [appointments]);

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error("Erro ao fazer logout:", error);
    }
  };

  const handleAddService = async () => {
    console.log("handleAddService chamado");
    console.log("newService:", newService);

    if (!newService.name || newService.name.trim() === "") {
      alert("Preencha o nome do serviço");
      return;
    }

    if (newService.price <= 0 || isNaN(newService.price)) {
      alert("Preencha um preço válido");
      return;
    }

    if (!userData?.uid) {
      alert("Erro: usuário não autenticado");
      return;
    }

    try {
      console.log("Salvando serviço no Firestore...");

      const serviceData = {
        professionalId: userData.uid,
        name: newService.name,
        duration: newService.duration,
        price: newService.price,
        description: newService.description,
        createdAt: new Date(),
      };

      const docRef = await addDoc(collection(db, "services"), serviceData);
      console.log("Serviço salvo com ID:", docRef.id);

      const service: Service = {
        id: docRef.id,
        name: newService.name,
        duration: newService.duration,
        price: newService.price,
        description: newService.description,
      };

      setServices([...services, service]);
      console.log("Serviços após adição:", [...services, service]);

      setNewService({ name: "", duration: 30, price: 0, description: "" });
      setShowServiceModal(false);

      alert("Serviço adicionado com sucesso!");
    } catch (error) {
      console.error("Erro ao salvar serviço:", error);
      alert("Erro ao salvar serviço. Tente novamente.");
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

      <div className="relative z-10 min-h-screen">
        {/* Header */}
        <div className="glass-card border-0 border-b border-white/20 rounded-none">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-purple-600 rounded-full flex items-center justify-center">
                  <UserCheck className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold gradient-text">
                    Bem-vinda, {userData?.name || "Profissional"}!
                  </h1>
                  <p className="text-gray-600">
                    {userData?.professionalType === "manicure" && "Manicure"}
                    {userData?.professionalType === "cabeleireira" &&
                      "Cabeleireira"}
                    {userData?.professionalType === "maquiadora" &&
                      "Maquiadora"}
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  console.log("Botão SAIR clicado!");
                  setShowLogoutModal(true);
                }}
                className="group inline-flex items-center px-4 py-2 bg-white/40 backdrop-blur-sm border border-white/30 rounded-xl text-gray-700 font-medium hover:bg-white/60 hover:shadow-lg transition-all duration-200"
              >
                <LogOut className="w-4 h-4 mr-2 group-hover:text-red-600 transition-colors" />
                Sair
              </button>
            </div>

            {/* Aviso de Agendamentos Pendentes */}
            {getPendingAppointments().length > 0 && (
              <div className="mt-4 bg-gradient-to-r from-amber-50 to-orange-50 border-l-4 border-amber-400 rounded-xl p-4 shadow-lg shadow-amber-100/50">
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full flex items-center justify-center animate-bounce">
                      <AlertCircle className="w-4 h-4 text-white" />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-amber-900">
                        📋 Agendamentos Pendentes
                      </h3>
                      <span className="inline-flex items-center px-2 py-1 bg-amber-100 text-amber-800 text-xs font-bold rounded-full">
                        {getPendingAppointments().length}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-amber-700">
                      Você tem {getPendingAppointments().length} agendamento(s)
                      aguardando sua aprovação
                    </p>
                    <button
                      onClick={() => setActiveTab("appointments")}
                      className="mt-2 inline-flex items-center text-xs font-medium text-amber-600 hover:text-amber-800 bg-amber-100 hover:bg-amber-200 px-3 py-1.5 rounded-lg transition-all duration-200 group"
                    >
                      <span>Revisar agora</span>
                      <svg
                        className="ml-1 w-3 h-3 transition-transform group-hover:translate-x-1"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 5l7 7-7 7"
                        />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="px-6 py-8">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {stats.map((stat, index) => (
              <div
                key={index}
                className="glass-card p-6 hover:transform hover:scale-105 transition-all duration-300"
              >
                <div className="flex items-center justify-between mb-4">
                  <div
                    className={`w-12 h-12 bg-gradient-to-br ${stat.gradient} rounded-xl flex items-center justify-center`}
                  >
                    <stat.icon className="w-6 h-6 text-white" />
                  </div>
                  {stat.value !== "0" && stat.value !== "R$ 0" && (
                    <div className="flex items-center text-green-500 text-sm">
                      <TrendingUp className="w-4 h-4 mr-1" />
                      +12%
                    </div>
                  )}
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-1">
                  {stat.value}
                </h3>
                <p className="text-gray-600 text-sm">{stat.label}</p>
                {stat.subtitle && (
                  <p className="text-gray-500 text-xs mt-1">{stat.subtitle}</p>
                )}
              </div>
            ))}
          </div>

          {/* Tabs */}
          <div className="flex space-x-1 mb-8 bg-white/20 backdrop-blur-sm rounded-xl p-1 max-w-lg">
            {["overview", "appointments", "services", "clients"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 px-3 py-2 rounded-lg font-medium transition-all duration-200 text-sm ${
                  activeTab === tab
                    ? "bg-white/80 text-gray-900 shadow-md"
                    : "text-gray-600 hover:text-gray-900 hover:bg-white/40"
                }`}
              >
                {tab === "overview" && "Visão Geral"}
                {tab === "appointments" && "Agendamentos"}
                {tab === "services" && "Serviços"}
                {tab === "clients" && "Clientes"}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          {activeTab === "overview" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Today's Appointments */}
              <div className="glass-card p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold gradient-text">
                    Agendamentos de Hoje
                  </h2>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setShowScheduleModal(true)}
                      className="flex items-center space-x-2 px-3 py-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-all duration-200"
                      title="Configurar horários"
                    >
                      <Clock className="w-4 h-4" />
                      <span className="text-sm font-medium">Horários</span>
                    </button>
                    <button
                      onClick={refreshAppointments}
                      className="flex items-center space-x-2 px-3 py-2 bg-white/60 backdrop-blur-sm rounded-lg hover:bg-white/80 transition-all duration-200 text-gray-700"
                      title="Atualizar agendamentos"
                    >
                      <RefreshCw className="w-4 h-4" />
                      <span className="text-sm font-medium">Atualizar</span>
                    </button>
                  </div>
                </div>
                <div className="space-y-4" key={`${renderKey}-${forceUpdate}`}>
                  {getTodayAppointments().length > 0 ? (
                    getTodayAppointments()
                      .slice(0, 3)
                      .map((appointment) => (
                        <div
                          key={appointment.id}
                          className="flex items-center justify-between p-4 bg-white/40 backdrop-blur-sm rounded-xl"
                        >
                          <div className="flex items-center space-x-4">
                            <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-purple-600 rounded-full flex items-center justify-center">
                              <Calendar className="w-5 h-5 text-white" />
                            </div>
                            <div>
                              <p className="font-semibold text-gray-900">
                                {appointment.clientName}
                              </p>
                              <p className="text-sm text-gray-600">
                                {appointment.serviceName}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-gray-900">
                              {appointment.time}
                            </p>
                            <span
                              className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                appointment.status === "confirmed"
                                  ? "bg-green-100 text-green-800"
                                  : appointment.status === "cancelled"
                                    ? "bg-red-100 text-red-800"
                                    : "bg-yellow-100 text-yellow-800"
                              }`}
                            >
                              {appointment.status === "confirmed"
                                ? "Confirmado"
                                : appointment.status === "cancelled"
                                  ? "Cancelado"
                                  : "Pendente"}
                            </span>
                            {appointment.status !== "cancelled" && (
                              <button
                                onClick={() =>
                                  cancelAppointment(appointment.id)
                                }
                                className="ml-2 p-1 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition-colors"
                                title="Cancelar agendamento"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>
                      ))
                  ) : (
                    <div className="text-center py-8">
                      <p className="text-gray-600">
                        Nenhum agendamento para hoje
                      </p>
                    </div>
                  )}
                </div>
                <button
                  onClick={() => setActiveTab("appointments")}
                  className="w-full mt-4 px-4 py-2 bg-gradient-to-r from-primary-500 to-purple-600 text-white rounded-xl font-medium hover:shadow-lg transition-all duration-200"
                >
                  Ver Todos os Agendamentos
                </button>
              </div>

              {/* Recent Clients */}
              <div className="glass-card p-6">
                <h2 className="text-xl font-bold gradient-text mb-6">
                  Clientes Recentes
                </h2>
                <div className="space-y-4">
                  {getRecentClients().map((client) => (
                    <div
                      key={client.id}
                      className="flex items-center justify-between p-4 bg-white/40 backdrop-blur-sm rounded-xl"
                    >
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 bg-gradient-to-br from-accent-500 to-orange-600 rounded-full flex items-center justify-center">
                          <Users className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">
                            {client.name}
                          </p>
                          <p className="text-sm text-gray-600">
                            {client.favoriteService}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-600">
                          {client.lastVisit}
                        </p>
                        <p className="text-xs text-gray-500">
                          {client.totalAppointments} visitas
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
                <button
                  onClick={() => setActiveTab("clients")}
                  className="w-full mt-4 px-4 py-2 bg-gradient-to-r from-accent-500 to-orange-600 text-white rounded-xl font-medium hover:shadow-lg transition-all duration-200"
                >
                  Ver Todos os Clientes
                </button>
              </div>
            </div>
          )}

          {activeTab === "appointments" && (
            <div className="glass-card p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold gradient-text">
                  Todos os Agendamentos
                </h2>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={refreshAppointments}
                    className="flex items-center space-x-2 px-3 py-2 bg-white/60 backdrop-blur-sm rounded-lg hover:bg-white/80 transition-all duration-200 text-gray-700"
                    title="Atualizar agendamentos"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span className="text-sm font-medium">Atualizar</span>
                  </button>
                  <button className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-primary-500 to-purple-600 text-white rounded-xl font-medium hover:shadow-lg transition-all duration-200">
                    <Plus className="w-4 h-4 mr-2" />
                    Novo Agendamento
                  </button>
                </div>
              </div>
              <div className="space-y-4">
                {getSortedAppointments().map((appointment) => (
                  <div
                    key={appointment.id}
                    className={`flex items-center justify-between p-4 rounded-xl transition-all duration-200 ${
                      appointment.status === "cancelled"
                        ? "bg-gray-100/50 opacity-75"
                        : "bg-white/40 backdrop-blur-sm"
                    }`}
                  >
                    <div className="flex items-center space-x-4">
                      <div
                        className={`w-12 h-12 rounded-full flex items-center justify-center ${
                          appointment.status === "cancelled"
                            ? "bg-gray-300"
                            : "bg-gradient-to-br from-primary-500 to-purple-600"
                        }`}
                      >
                        <Calendar
                          className={`w-6 h-6 ${
                            appointment.status === "cancelled"
                              ? "text-gray-600"
                              : "text-white"
                          }`}
                        />
                      </div>
                      <div>
                        <p
                          className={`font-semibold ${
                            appointment.status === "cancelled"
                              ? "text-gray-600"
                              : "text-gray-900"
                          }`}
                        >
                          {appointment.clientName}
                        </p>
                        <p
                          className={`text-sm ${
                            appointment.status === "cancelled"
                              ? "text-gray-500"
                              : "text-gray-600"
                          }`}
                        >
                          {appointment.serviceName}
                        </p>
                        <p className="text-xs text-gray-500">
                          {appointment.clientPhone}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">
                        {appointment.date} - {appointment.time}
                      </p>
                      <span
                        className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                          appointment.status === "confirmed"
                            ? "bg-green-100 text-green-800"
                            : appointment.status === "cancelled"
                              ? "bg-red-100 text-red-800"
                              : "bg-yellow-100 text-yellow-800"
                        }`}
                      >
                        {appointment.status === "confirmed"
                          ? "Confirmado"
                          : appointment.status === "cancelled"
                            ? "Cancelado"
                            : "Pendente"}
                      </span>
                      {appointment.status === "pending" && (
                        <div className="flex space-x-2 mt-2">
                          <button
                            onClick={() => approveAppointment(appointment.id)}
                            className="px-3 py-1 bg-green-600 text-white text-xs rounded-lg hover:bg-green-700 transition-colors"
                            title="Aprovar agendamento"
                          >
                            ✅ Aprovar
                          </button>
                          <button
                            onClick={() => rejectAppointment(appointment.id)}
                            className="px-3 py-1 bg-red-600 text-white text-xs rounded-lg hover:bg-red-700 transition-colors"
                            title="Rejeitar agendamento"
                          >
                            ❌ Rejeitar
                          </button>
                          <button
                            onClick={() => sendWhatsAppMessage(appointment)}
                            className="px-3 py-1 bg-green-500 text-white text-xs rounded-lg hover:bg-green-600 transition-colors"
                            title="Entrar em contato via WhatsApp"
                          >
                            📱 Contato
                          </button>
                        </div>
                      )}
                      {appointment.status === "confirmed" && (
                        <div className="flex space-x-2 mt-2">
                          <button
                            onClick={() => cancelAppointment(appointment.id)}
                            className="p-1 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition-colors"
                            title="Cancelar agendamento"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => sendWhatsAppMessage(appointment)}
                            className="p-1 text-green-600 hover:text-green-800 hover:bg-green-50 rounded-lg transition-colors"
                            title="Entrar em contato via WhatsApp"
                          >
                            <svg
                              className="w-4 h-4"
                              fill="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.149-.67.149-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414-.074-.123-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.296A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                            </svg>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                {getSortedAppointments().length === 0 && (
                  <div className="text-center py-12">
                    <p className="text-gray-600">
                      Nenhum agendamento encontrado
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "services" && (
            <div className="glass-card p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold gradient-text">
                  Meus Serviços
                </h2>
                <button
                  onClick={() => setShowServiceModal(true)}
                  className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-accent-500 to-orange-600 text-white rounded-xl font-medium hover:shadow-lg transition-all duration-200"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Adicionar Serviço
                </button>
              </div>
              <div className="space-y-4">
                {loadingServices ? (
                  <div className="text-center py-12">
                    <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Carregando serviços...</p>
                  </div>
                ) : services.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Scissors className="w-12 h-12 text-gray-400" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">
                      Nenhum serviço cadastrado
                    </h3>
                    <p className="text-gray-600 mb-4">
                      Adicione seus serviços para que os clientes possam agendar
                    </p>
                    <button
                      onClick={() => setShowServiceModal(true)}
                      className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-accent-500 to-orange-600 text-white rounded-xl font-medium hover:shadow-lg transition-all duration-200"
                    >
                      <Plus className="w-5 h-5 mr-2" />
                      Cadastrar Primeiro Serviço
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {services.map((service) => (
                      <div
                        key={service.id}
                        className="p-4 bg-white/40 backdrop-blur-sm rounded-xl border border-white/30"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <h3 className="font-semibold text-gray-900 text-lg">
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
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "clients" && (
            <div className="glass-card p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold gradient-text">
                  Todos os Clientes
                </h2>
                <button
                  onClick={() => setShowManualBookingModal(true)}
                  className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-accent-500 to-orange-600 text-white rounded-xl font-medium hover:shadow-lg transition-all duration-200"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Novo Agendamento
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {getRecentClients().map((client) => (
                  <div
                    key={client.id}
                    className="p-6 bg-white/40 backdrop-blur-sm rounded-xl"
                  >
                    <div className="flex items-center space-x-4 mb-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-accent-500 to-orange-600 rounded-full flex items-center justify-center">
                        <Users className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">
                          {client.name}
                        </p>
                        <div className="flex items-center text-yellow-500 text-sm">
                          <Star className="w-4 h-4 mr-1 fill-current" />
                          4.8
                        </div>
                      </div>
                    </div>
                    <div className="space-y-2 text-sm">
                      <p className="text-gray-600">
                        <span className="font-medium">Serviço favorito:</span>{" "}
                        {client.favoriteService}
                      </p>
                      <p className="text-gray-600">
                        <span className="font-medium">Total de visitas:</span>{" "}
                        {client.totalAppointments}
                      </p>
                      <p className="text-gray-600">
                        <span className="font-medium">Última visita:</span>{" "}
                        {client.lastVisit}
                      </p>
                    </div>
                    <button className="w-full mt-4 px-4 py-2 bg-white/60 backdrop-blur-sm border border-white/30 rounded-xl text-gray-700 font-medium hover:bg-white/80 transition-all duration-200">
                      Ver Detalhes
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Service Modal */}
      {showServiceModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="glass-card p-8 max-w-md w-full mx-4">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold gradient-text">
                Adicionar Serviço
              </h2>
              <button
                onClick={() => setShowServiceModal(false)}
                className="p-2 hover:bg-white/20 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-600" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nome do Serviço
                </label>
                <input
                  type="text"
                  value={newService.name}
                  onChange={(e) =>
                    setNewService({ ...newService, name: e.target.value })
                  }
                  className="w-full px-4 py-3 bg-white/40 backdrop-blur-sm border border-white/30 rounded-xl text-gray-700 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="Ex: Manicure Simples"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Duração (minutos)
                </label>
                <input
                  type="number"
                  value={newService.duration}
                  onChange={(e) =>
                    setNewService({
                      ...newService,
                      duration: parseInt(e.target.value),
                    })
                  }
                  className="w-full px-4 py-3 bg-white/40 backdrop-blur-sm border border-white/30 rounded-xl text-gray-700 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="30"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Preço (R$)
                </label>
                <input
                  type="number"
                  value={newService.price}
                  onChange={(e) =>
                    setNewService({
                      ...newService,
                      price: parseFloat(e.target.value),
                    })
                  }
                  className="w-full px-4 py-3 bg-white/40 backdrop-blur-sm border border-white/30 rounded-xl text-gray-700 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="30.00"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Descrição
                </label>
                <textarea
                  value={newService.description}
                  onChange={(e) =>
                    setNewService({
                      ...newService,
                      description: e.target.value,
                    })
                  }
                  rows={3}
                  className="w-full px-4 py-3 bg-white/40 backdrop-blur-sm border border-white/30 rounded-xl text-gray-700 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="Descreva o serviço..."
                />
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  onClick={() => setShowServiceModal(false)}
                  className="flex-1 px-4 py-3 bg-white/40 backdrop-blur-sm border border-white/30 rounded-xl text-gray-700 font-medium hover:bg-white/60 transition-all duration-200"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleAddService}
                  className="flex-1 px-4 py-3 bg-gradient-to-r from-accent-500 to-orange-600 text-white rounded-xl font-medium hover:shadow-lg transition-all duration-200"
                >
                  Adicionar Serviço
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Confirmação de Cancelamento */}
      {showCancelModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl transform transition-all">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trash2 className="w-8 h-8 text-red-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">
                Cancelar Agendamento
              </h3>
              <p className="text-gray-600">
                Tem certeza que deseja cancelar este agendamento? Esta ação não
                pode ser desfeita.
              </p>
            </div>

            <div className="flex space-x-4">
              <button
                onClick={closeCancelModal}
                className="flex-1 px-6 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-colors"
              >
                Manter Agendamento
              </button>
              <button
                onClick={confirmCancelAppointment}
                className="flex-1 px-6 py-3 bg-red-600 text-white rounded-xl font-medium hover:bg-red-700 transition-colors"
              >
                Sim, Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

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

      {/* Modal de Configuração de Horários */}
      {showScheduleModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl transform transition-all">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold gradient-text">
                Configurar Horários
              </h2>
              <button
                onClick={() => setShowScheduleModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-600" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Horário de Início
                  </label>
                  <input
                    type="time"
                    value={workSchedule.startTime}
                    onChange={(e) =>
                      setWorkSchedule({
                        ...workSchedule,
                        startTime: e.target.value,
                      })
                    }
                    className="w-full px-4 py-3 bg-white/40 backdrop-blur-sm border border-white/30 rounded-xl text-gray-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Horário de Fim
                  </label>
                  <input
                    type="time"
                    value={workSchedule.endTime}
                    onChange={(e) =>
                      setWorkSchedule({
                        ...workSchedule,
                        endTime: e.target.value,
                      })
                    }
                    className="w-full px-4 py-3 bg-white/40 backdrop-blur-sm border border-white/30 rounded-xl text-gray-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Intervalo entre Agendamentos
                </label>
                <select
                  value={workSchedule.intervalMinutes}
                  onChange={(e) =>
                    setWorkSchedule({
                      ...workSchedule,
                      intervalMinutes: parseInt(e.target.value),
                    })
                  }
                  className="w-full px-4 py-3 bg-white/40 backdrop-blur-sm border border-white/30 rounded-xl text-gray-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value={15}>15 minutos</option>
                  <option value={30}>30 minutos</option>
                  <option value={45}>45 minutos</option>
                  <option value={60}>60 minutos</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Dias de Trabalho
                </label>
                <div className="space-y-2">
                  {[
                    { value: "monday", label: "Segunda-feira" },
                    { value: "tuesday", label: "Terça-feira" },
                    { value: "wednesday", label: "Quarta-feira" },
                    { value: "thursday", label: "Quinta-feira" },
                    { value: "friday", label: "Sexta-feira" },
                    { value: "saturday", label: "Sábado" },
                    { value: "sunday", label: "Domingo" },
                  ].map((day) => (
                    <label
                      key={day.value}
                      className="flex items-center space-x-2"
                    >
                      <input
                        type="checkbox"
                        checked={workSchedule.workDays.includes(day.value)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setWorkSchedule({
                              ...workSchedule,
                              workDays: [...workSchedule.workDays, day.value],
                            });
                          } else {
                            setWorkSchedule({
                              ...workSchedule,
                              workDays: workSchedule.workDays.filter(
                                (d) => d !== day.value,
                              ),
                            });
                          }
                        }}
                        className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500"
                      />
                      <span className="text-gray-700">{day.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  onClick={() => setShowScheduleModal(false)}
                  className="flex-1 px-4 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={async () => {
                    if (!userData?.uid) return;

                    try {
                      console.log("Salvando configuração de horários...");
                      await setDoc(doc(db, "workSchedules", userData.uid), {
                        ...workSchedule,
                        updatedAt: new Date(),
                        professionalId: userData.uid,
                      });

                      setShowScheduleModal(false);
                      showSuccessToast("Horários salvos com sucesso!");
                      console.log("Horários salvos no Firestore");
                    } catch (error) {
                      console.error("Erro ao salvar horários:", error);
                      alert("Erro ao salvar horários. Tente novamente.");
                    }
                  }}
                  className="flex-1 px-4 py-3 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-xl font-medium hover:shadow-lg transition-all duration-200"
                >
                  Salvar Horários
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Notificação de Sucesso */}
      {showSuccessNotification && (
        <div className="fixed top-4 right-4 z-50 animate-pulse">
          <div className="bg-green-500 text-white px-6 py-4 rounded-xl shadow-2xl flex items-center space-x-3 min-w-[300px]">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                <svg
                  className="w-5 h-5 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
            </div>
            <div className="flex-1">
              <p className="font-medium text-white">{notificationMessage}</p>
            </div>
            <button
              onClick={() => setShowSuccessNotification(false)}
              className="flex-shrink-0 ml-4 text-white/80 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* Modal de Confirmação de Rejeição */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl transform transition-all">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <X className="w-8 h-8 text-orange-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">
                Rejeitar Agendamento
              </h3>
              <p className="text-gray-600">
                Tem certeza que deseja rejeitar este agendamento? O cliente será
                notificado e o agendamento será cancelado.
              </p>
            </div>

            <div className="flex space-x-4">
              <button
                onClick={closeRejectModal}
                className="flex-1 px-6 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-colors"
              >
                Manter Pendente
              </button>
              <button
                onClick={confirmRejectAppointment}
                className="flex-1 px-6 py-3 bg-orange-600 text-white rounded-xl font-medium hover:bg-orange-700 transition-colors"
              >
                Sim, Rejeitar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Agendamento Manual */}
      <ManualBookingModal
        isOpen={showManualBookingModal}
        onClose={() => setShowManualBookingModal(false)}
        professionalId={userData?.uid || ""}
        services={services}
        workSchedule={workSchedule}
        onSuccess={() => {
          // Recarregar agendamentos após criar novo
          const loadAppointments = async () => {
            if (!userData?.uid) return;
            const q = query(
              collection(db, "appointments"),
              where("professionalId", "==", userData.uid),
            );
            const querySnapshot = await getDocs(q);
            const appointmentsList: Appointment[] = [];
            querySnapshot.forEach((doc) => {
              const data = doc.data();
              appointmentsList.push({
                id: doc.id,
                clientName: data.clientName || "Cliente",
                serviceName: data.serviceName || "Serviço",
                time: data.time || "",
                date: data.date || "",
                status: data.status || "confirmed",
                clientPhone: data.clientPhone || "",
                servicePrice: data.servicePrice || 0,
              });
            });
            setAppointments(appointmentsList);
          };
          loadAppointments();
        }}
      />
    </div>
  );
}
