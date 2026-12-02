import Link from "next/link";

export const metadata = {
  title: "Términos y Política de Privacidad | FacilApp",
  description: "Términos y condiciones de uso y política de privacidad de FacilApp.",
};

export default function LegalPage() {
  return (
    <main className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8 text-slate-800">
      <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-10 space-y-10">
        {/* Cabecera */}
        <div className="border-b border-slate-200 pb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Marco Legal — FacilApp
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Última actualización: Diciembre de 2026
            </p>
          </div>
          <Link
            href="/"
            className="text-sm font-medium text-blue-600 hover:text-blue-700"
          >
            ← Volver al inicio
          </Link>
        </div>

        {/* Navegación rápida */}
        <nav className="flex gap-4 text-sm font-medium bg-slate-100 p-3 rounded-lg">
          <a href="#terminos" className="text-blue-600 hover:underline">
            1. Términos y Condiciones
          </a>
          <span className="text-slate-400">|</span>
          <a href="#privacidad" className="text-blue-600 hover:underline">
            2. Política de Privacidad
          </a>
        </nav>

        {/* SECCIÓN 1: TÉRMINOS Y CONDICIONES */}
        <section id="terminos" className="space-y-4 scroll-mt-8">
          <h2 className="text-xl font-bold text-slate-900">
            1. Términos y Condiciones de Uso
          </h2>

          <h3 className="font-semibold text-slate-900">1.1. Aceptación del servicio</h3>
          <p className="text-sm leading-relaxed text-slate-600">
            Al registrarte, acceder o utilizar <strong>FacilApp</strong> (disponible en{" "}
            <span className="font-medium">www.facil-app.com.ar</span>), aceptás quedar
            vinculado por estos Términos y Condiciones. Si no estás de acuerdo con alguna
            de estas condiciones, deberás abstenerte de utilizar la plataforma.
          </p>

          <h3 className="font-semibold text-slate-900">1.2. Descripción de la plataforma</h3>
          <p className="text-sm leading-relaxed text-slate-600">
            FacilApp es una aplicación web bajo modalidad Software como Servicio (SaaS)
            destinada a la gestión y organización operativa de sus usuarios. Nos reservamos
            el derecho de actualizar, mejorar o modificar funcionalidades para optimizar el
            rendimiento del sistema.
          </p>

          <h3 className="font-semibold text-slate-900">1.3. Cuentas y seguridad</h3>
          <p className="text-sm leading-relaxed text-slate-600">
            El usuario es responsable de mantener la confidencialidad de sus credenciales
            de acceso (correo electrónico y contraseña o inicio de sesión mediante Google)
            y de toda actividad que ocurra bajo su cuenta. El uso fraudulento, automatizado
            abusivo o contrario a la ley facultará a FacilApp a suspender o cancelar la cuenta.
          </p>

          <h3 className="font-semibold text-slate-900">1.4. Pagos, suscripciones y bajas</h3>
          <p className="text-sm leading-relaxed text-slate-600">
            Los planes pagos o suscripciones se procesan de forma segura a través de{" "}
            <strong>Mercado Pago</strong>. El usuario puede cancelar la renovación de su
            suscripción en cualquier momento antes del próximo ciclo de facturación desde
            su panel o solicitándolo por correo electrónico. No se realizan reembolsos por
            períodos ya iniciados, salvo disposición legal aplicable.
          </p>

          <h3 className="font-semibold text-slate-900">1.5. Limitación de responsabilidad</h3>
          <p className="text-sm leading-relaxed text-slate-600">
            FacilApp se brinda &quot;tal cual&quot; y según disponibilidad. Aunque aplicamos
            buenas prácticas de seguridad y respaldo, no garantizamos la ausencia absoluta
            de interrupciones derivadas de proveedores de infraestructura, redes o fallas
            externas de terceros.
          </p>
        </section>

        <hr className="border-slate-200" />

        {/* SECCIÓN 2: POLÍTICA DE PRIVACIDAD */}
        <section id="privacidad" className="space-y-4 scroll-mt-8">
          <h2 className="text-xl font-bold text-slate-900">
            2. Política de Privacidad
          </h2>

          <h3 className="font-semibold text-slate-900">2.1. Datos que recopilamos</h3>
          <p className="text-sm leading-relaxed text-slate-600">
            Para brindar el servicio recopilamos únicamente los datos necesarios: nombre,
            dirección de correo electrónico, información cargada por el usuario dentro de
            su espacio de trabajo y registros técnicos básicos de acceso y pagos (sin
            almacenar datos sensibles de tarjetas de crédito, los cuales son gestionados
            exclusivamente por Mercado Pago).
          </p>

          <h3 className="font-semibold text-slate-900">2.2. Finalidad y proveedores terceros</h3>
          <p className="text-sm leading-relaxed text-slate-600">
            Tus datos se utilizan exclusivamente para autenticar tu cuenta, operar las
            funciones de FacilApp, enviar notificaciones transaccionales y gestionar cobros.
            No vendemos ni cedemos bases de datos a terceros. Para operar, utilizamos
            proveedores tecnológicos con altos estándares de seguridad:
          </p>
          <ul className="list-disc pl-5 text-sm text-slate-600 space-y-1">
            <li><strong>Supabase:</strong> alojamiento de base de datos y autenticación.</li>
            <li><strong>Google OAuth:</strong> inicio de sesión opcional mediante cuenta de Google.</li>
            <li><strong>Resend:</strong> envío de correos electrónicos de verificación y seguridad.</li>
            <li><strong>Mercado Pago:</strong> procesamiento de pagos y suscripciones.</li>
            <li><strong>Vercel:</strong> infraestructura de alojamiento web.</li>
          </ul>

          <h3 className="font-semibold text-slate-900">
            2.3. Derechos del titular de los datos (Ley 25.326 — Argentina)
          </h3>
          <p className="text-sm leading-relaxed text-slate-600">
            En cumplimiento de la Ley N° 25.326 de Protección de los Datos Personales de la
            República Argentina, el titular de los datos personales tiene la facultad de
            ejercer el derecho de acceso, rectificación, actualización y supresión de su
            información en forma gratuita, escribiendo a{" "}
            <a
              href="mailto:soporte@facil-app.com.ar"
              className="text-blue-600 hover:underline font-medium"
            >
              soporte.facil-app@gmail.com.ar
            </a>
            .
          </p>
        </section>
      </div>
    </main>
  );
}