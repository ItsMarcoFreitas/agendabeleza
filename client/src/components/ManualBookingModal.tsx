import { useState, useEffect } from "react";
import { X, Calendar, Clock, User, Phone, DollarSign } from "lucide-react";
import { db } from "../firebase/config";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";

interface ManualBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  professionalId: string;
  services: any[];
  workSchedule?: {
    startTime: string;
    endTime: string;
    intervalMinutes: number;
    workDays: string[];
  };
  onSuccess: () => void;
}

export default function ManualBookingModal({
  isOpen,
  onClose,
  professionalId,
  services,
  workSchedule,
  onSuccess,
}: ManualBookingModalProps) {
  const [formData, setFormData] = useState({
    clientName: "",
    clientPhone: "",
    serviceId: "",
    date: "",
    time: "",
    notes: "",
  });
  const [loading, setLoading] = useState(false);
  const [availableTimes, setAvailableTimes] = useState<string[]>([]);

  // Gerar horários disponíveis baseado no serviço selecionado
  useEffect(() => {
    if (formData.serviceId && formData.date) {
      const selectedService = services.find((s) => s.id === formData.serviceId);
      if (selectedService) {
        generateAvailableTimes(selectedService.duration);
      }
    }
  }, [formData.serviceId, formData.date, services]);

  const generateAvailableTimes = (_duration: number) => {
    const times: string[] = [];

    // Usar horário do profissional ou padrão
    const schedule = workSchedule || {
      startTime: "08:00",
      endTime: "18:00",
      intervalMinutes: 30,
    };

    const [startHour, startMinute] = schedule.startTime.split(":").map(Number);
    const [endHour, endMinute] = schedule.endTime.split(":").map(Number);
    const interval = schedule.intervalMinutes;

    const today = new Date().toISOString().split("T")[0];
    const isToday = formData.date === today;
    const now = new Date();
    const nowMinutes = now.getHours() * 60 + now.getMinutes();

    let currentTimeMinutes = startHour * 60 + startMinute;
    const endMinutes = endHour * 60 + endMinute;

    while (currentTimeMinutes < endMinutes) {
      const hours = Math.floor(currentTimeMinutes / 60);
      const minutes = currentTimeMinutes % 60;
      const timeString = `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}`;

      // Se for hoje, só mostrar horários futuros
      if (isToday && currentTimeMinutes <= nowMinutes) {
        currentTimeMinutes += interval;
        continue; // Pular horários passados
      }

      times.push(timeString);
      currentTimeMinutes += interval;
    }

    setAvailableTimes(times);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (
        !formData.clientName ||
        !formData.clientPhone ||
        !formData.serviceId ||
        !formData.date ||
        !formData.time
      ) {
        alert("Por favor, preencha todos os campos obrigatórios.");
        return;
      }

      const selectedService = services.find((s) => s.id === formData.serviceId);
      if (!selectedService) {
        alert("Serviço não encontrado.");
        return;
      }

      // Criar agendamento confirmado diretamente
      const appointmentData = {
        professionalId,
        clientName: formData.clientName,
        clientPhone: formData.clientPhone,
        serviceName: selectedService.name,
        servicePrice: selectedService.price,
        serviceDuration: selectedService.duration,
        date: formData.date,
        time: formData.time,
        status: "confirmed",
        notes: formData.notes,
        createdAt: serverTimestamp(),
        source: "manual", // Indica que foi criado manualmente
      };

      await addDoc(collection(db, "appointments"), appointmentData);

      // Limpar formulário
      setFormData({
        clientName: "",
        clientPhone: "",
        serviceId: "",
        date: "",
        time: "",
        notes: "",
      });

      onClose();
      onSuccess();
      alert("Agendamento criado com sucesso!");
    } catch (error) {
      console.error("Erro ao criar agendamento:", error);
      alert("Erro ao criar agendamento. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl transform transition-all max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">
            Novo Agendamento Manual
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Nome do Cliente */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <User className="w-4 h-4 inline mr-2" />
              Nome do Cliente *
            </label>
            <input
              type="text"
              required
              value={formData.clientName}
              onChange={(e) =>
                setFormData({ ...formData, clientName: e.target.value })
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="Nome completo do cliente"
            />
          </div>

          {/* Telefone */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Phone className="w-4 h-4 inline mr-2" />
              Telefone *
            </label>
            <input
              type="tel"
              required
              value={formData.clientPhone}
              onChange={(e) =>
                setFormData({ ...formData, clientPhone: e.target.value })
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="(11) 98765-4321"
            />
          </div>

          {/* Serviço */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <DollarSign className="w-4 h-4 inline mr-2" />
              Serviço *
            </label>
            <select
              required
              value={formData.serviceId}
              onChange={(e) =>
                setFormData({ ...formData, serviceId: e.target.value })
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="">Selecione um serviço</option>
              {services.map((service) => (
                <option key={service.id} value={service.id}>
                  {service.name} - R$ {service.price.toFixed(2)} (
                  {service.duration}min)
                </option>
              ))}
            </select>
          </div>

          {/* Data */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Calendar className="w-4 h-4 inline mr-2" />
              Data *
            </label>
            <input
              type="date"
              required
              value={formData.date}
              onChange={(e) =>
                setFormData({ ...formData, date: e.target.value })
              }
              min={new Date().toISOString().split("T")[0]}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          {/* Horário */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Clock className="w-4 h-4 inline mr-2" />
              Horário *
            </label>
            <select
              required
              value={formData.time}
              onChange={(e) =>
                setFormData({ ...formData, time: e.target.value })
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              disabled={!formData.date || !formData.serviceId}
            >
              <option value="">Selecione um horário</option>
              {availableTimes.map((time) => (
                <option key={time} value={time}>
                  {time}
                </option>
              ))}
            </select>
          </div>

          {/* Observações */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Observações
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) =>
                setFormData({ ...formData, notes: e.target.value })
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              rows={3}
              placeholder="Informações adicionais sobre o agendamento"
            />
          </div>

          {/* Botões */}
          <div className="flex space-x-4 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-primary-500 to-purple-600 text-white rounded-xl font-medium hover:shadow-lg transition-all duration-200 disabled:opacity-50"
            >
              {loading ? "Criando..." : "Criar Agendamento"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
