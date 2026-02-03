import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { Star } from "lucide-react";
import { registerUser } from "../services/authService";

const registerProfessionalSchema = z
  .object({
    name: z.string().min(3, "Nome deve ter pelo menos 3 caracteres"),
    email: z.string().email("Email inválido"),
    password: z.string().min(6, "Senha deve ter pelo menos 6 caracteres"),
    confirmPassword: z.string().min(6, "Confirme sua senha"),
    phone: z.string().min(10, "Telefone deve ter pelo menos 10 dígitos"),
    professionalType: z.string().min(1, "Selecione um tipo"),
    bio: z.string().min(10, "Bio deve ter pelo menos 10 caracteres"),
    accessCode: z.string().min(6, "Código de acesso inválido"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Senhas não coincidem",
    path: ["confirmPassword"],
  });

type RegisterProfessionalFormData = z.infer<typeof registerProfessionalSchema>;

export default function RegisterProfessionalPage() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterProfessionalFormData>({
    resolver: zodResolver(registerProfessionalSchema),
  });

  const onSubmit = async (data: RegisterProfessionalFormData) => {
    setIsLoading(true);
    try {
      // Verificar código de acesso
      if (data.accessCode !== "PROFI2024") {
        toast.error(
          "Código de acesso inválido! Apenas profissionais autorizados podem criar conta.",
        );
        return;
      }

      await registerUser(data.email, data.password, {
        name: data.name,
        phone: data.phone,
        email: data.email,
        userType: "professional",
        professionalType: data.professionalType as
          | "manicure"
          | "cabeleireira"
          | "maquiadora",
        bio: data.bio,
      });

      toast.success("Conta de profissional criada com sucesso!");
      navigate("/login");
    } catch (error: any) {
      console.error("Erro ao criar conta:", error);

      // Tratar erros específicos do Firebase
      if (error.code === "auth/email-already-in-use") {
        toast.error("Este email já está em uso");
      } else if (error.code === "auth/weak-password") {
        toast.error("Senha muito fraca (mínimo 6 caracteres)");
      } else if (error.code === "auth/invalid-email") {
        toast.error("Email inválido");
      } else if (error.code === "auth/network-request-failed") {
        toast.error("Erro de conexão. Verifique sua internet.");
      } else if (
        error.message === "Usuário criado, mas erro ao salvar dados adicionais"
      ) {
        toast.success(
          "Conta criada! Mas houve um erro ao salvar dados adicionais.",
        );
        navigate("/login");
      } else {
        toast.error(`Erro: ${error.message || "Tente novamente."}`);
      }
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

      <div className="relative z-10 min-h-screen flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-md w-full">
          <div className="glass-card p-8">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-accent-500 to-orange-600 rounded-2xl mb-4">
                <Star className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-3xl font-bold gradient-text mb-2">
                Criar conta de Profissional
              </h2>
              <p className="text-gray-600">
                Transforme seu talento em um negócio de sucesso
              </p>
            </div>

            <div className="mb-6">
              <Link
                to="/"
                className="group inline-flex items-center justify-center w-full px-4 py-3 bg-white/40 backdrop-blur-sm border border-white/30 rounded-xl text-gray-700 font-medium hover:bg-white/60 hover:shadow-lg transform hover:scale-[1.02] transition-all duration-200"
              >
                <svg
                  className="w-4 h-4 mr-2 text-gray-600 group-hover:text-accent-600 transition-colors"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M10 19l-7-7m0 0l7-7m-7 7h18"
                  />
                </svg>
                Voltar para página inicial
              </Link>
            </div>

            <div className="space-y-4 mb-6">
              <Link
                to="/login"
                className="w-full flex justify-center btn-secondary"
              >
                Já tenho uma conta
              </Link>
              <Link
                to="/register"
                className="w-full flex justify-center btn-secondary bg-gradient-to-r from-primary-500 to-purple-600 text-white"
              >
                Sou um cliente
              </Link>
            </div>

            <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
              <div>
                <label
                  htmlFor="name"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Nome completo
                </label>
                <input
                  {...register("name")}
                  type="text"
                  className="input-field"
                  placeholder="Seu nome completo"
                />
                {errors.name && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.name.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Email
                </label>
                <input
                  {...register("email")}
                  type="email"
                  className="input-field"
                  placeholder="seu@email.com"
                />
                {errors.email && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="phone"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Telefone/WhatsApp
                </label>
                <input
                  {...register("phone")}
                  type="tel"
                  className="input-field"
                  placeholder="(11) 99999-9999"
                />
                {errors.phone && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.phone.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="professionalType"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Tipo de Profissional
                </label>
                <select
                  {...register("professionalType")}
                  className="input-field"
                >
                  <option value="">Selecione...</option>
                  <option value="manicure">Manicure</option>
                  <option value="cabeleireira">Cabeleireira</option>
                  <option value="maquiadora">Maquiadora</option>
                </select>
                {errors.professionalType && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.professionalType.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="bio"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Bio / Descrição
                </label>
                <textarea
                  {...register("bio")}
                  rows={3}
                  className="input-field"
                  placeholder="Fale um pouco sobre seu trabalho e especialidades..."
                />
                {errors.bio && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.bio.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Senha
                </label>
                <input
                  {...register("password")}
                  type="password"
                  className="input-field"
                  placeholder="Crie uma senha forte"
                />
                {errors.password && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.password.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="confirmPassword"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Confirmar Senha
                </label>
                <input
                  {...register("confirmPassword")}
                  type="password"
                  className="input-field"
                  placeholder="Confirme sua senha"
                />
                {errors.confirmPassword && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.confirmPassword.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="accessCode"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Código de Acesso Profissional
                </label>
                <input
                  {...register("accessCode")}
                  type="text"
                  className="input-field"
                  placeholder="Digite o código de acesso"
                />
                {errors.accessCode && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.accessCode.message}
                  </p>
                )}
                <p className="mt-1 text-xs text-gray-500">
                  Código fornecido apenas para profissionais verificados
                </p>
              </div>

              <div>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full btn-primary bg-gradient-to-r from-accent-500 to-orange-600 text-lg py-4 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? "Criando conta..." : "Criar Conta Profissional"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
