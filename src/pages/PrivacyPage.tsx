// Eduvelto — Privacy Policy (stage 3: class-wise homepage + mobile app).
//
// A real page (route /privacy-policy, linked from the footer; the old
// /privacy URL 301-redirects to it — Phase 2, 25 Nov 2026). Required
// BEFORE any AdSense submission. Bangla + English + Spanish (the
// Spanish policy was added 5 Dec 2026, locale-noindex build — the
// page renders a full Spanish translation when lang=es), written for
// a free education platform for Bangladesh. It states what is collected (account +
// learning progress), that student data is NEVER sold, the child-safety
// and guardian rules, and that ads are non-personalised only.
// Contact: ahmmizan23@gmail.com. Last updated 23 December 2026
// (truthful script-loading disclosure: the deferred adsbygoogle.js
// loader in src/main.tsx is described as it behaves, the
// non-personalised wording is reconciled with Google's required
// prior-visits disclosure; EEA/UK/Switzerland CMP consent message
// published by the owner in AdSense on 22 Dec 2026).
// NOTE: no ad unit renders yet (ADS_MASTER_ENABLED is false), but
// adsbygoogle.js itself loads deferred on public pages — first
// scroll/touch/click after load, or about 10 seconds after load —
// and that load is NOT gated by the cookie banner. Do not describe
// this as "only a verification code".
// EXAM ADS (binding, Hybrid Ad Strategy — owner brief 23 Nov 2026
// 21:52): NO ads during exams — the 22 Nov small-banner rule is
// superseded. Ads appear only AFTER a quiz/exam ends (result page
// banner). No ads inside AI answers or student conversations, and no
// ads on login/register, profile or admin pages.

import { PageShell } from '../components/PageShell';
import { Card } from '../components/ui';
import { useLanguage } from '../i18n/LanguageContext';

function Section({ bn, en, es, children }: { bn: string; en: string; es?: string; children: React.ReactNode }) {
  const { lang } = useLanguage();
  return (
    <Card style={{ marginBottom: 14 }}>
      <h2 style={{ fontSize: 18, color: 'var(--heading)', margin: '0 0 10px' }}>{lang === 'bn' ? bn : lang === 'es' && es ? es : en}</h2>
      <div style={{ fontSize: 15, lineHeight: 1.75, color: 'var(--ink)' }}>{children}</div>
    </Card>
  );
}

export default function PrivacyPage() {
  const { lang, t } = useLanguage();
  return (
    <PageShell titleBn="গোপনীয়তা নীতি" titleEn="Privacy Policy — Eduvelto" titleEs="Política de privacidad — Eduvelto" wide>
      <p style={{ color: 'var(--muted-ivory)', margin: '0 0 20px', lineHeight: 1.7 }}>
        {lang === 'es' ? (
          'Última actualización: 23 de diciembre de 2026. Eduvelto es una plataforma educativa para estudiantes de Bangladesh — las lecciones, los exámenes y la biblioteca son completamente gratuitos; los PDF de bancos de preguntas de la tienda se pueden comprar por separado (৳49–৳399). Esta política explica qué datos recopilamos, por qué los recopilamos y cómo se protege su información.'
        ) : (
          t({
            bn: 'সর্বশেষ হালনাগাদ: ২৩ ডিসেম্বর ২০২৬। Eduvelto বাংলাদেশের শিক্ষার্থীদের জন্য একটি শিক্ষা প্ল্যাটফর্ম — পাঠ, পরীক্ষা ও লাইব্রেরি সম্পূর্ণ বিনামূল্যে; ডিজিটাল স্টোরের প্রশ্নব্যাংক PDF আলাদা করে কেনা যায় (৳৪৯–৳৩৯৯)। এই নীতিতে বলা আছে আমরা কী তথ্য সংগ্রহ করি, কেন করি, আর আপনার তথ্য কীভাবে সুরক্ষিত থাকে।',
            en: 'Last updated: 23 December 2026. Eduvelto is an education platform for students of Bangladesh — lessons, exams and the library are completely free; digital question-bank PDFs in the store can be bought separately (৳49–৳399). This policy explains what data we collect, why we collect it, and how your data stays protected.',
          })
        )}
      </p>

      <Section bn="১. আমরা কী তথ্য সংগ্রহ করি" en="1. What data we collect" es="1. Qué datos recopilamos">
        {lang === 'bn' ? (
          <>
            <ul style={{ margin: 0, paddingLeft: 20 }}>
              <li>
                <strong>অ্যাকাউন্টের তথ্য:</strong> নাম, ইমেইল ঠিকানা, আর রেজিস্ট্রেশনের সময় আপনি যা
                দেন — শিক্ষার ধারা, শ্রেণি/বর্ষ, বিভাগ, বোর্ড/বিশ্ববিদ্যালয়, প্রতিষ্ঠান।
              </li>
              <li>
                <strong>শেখার তথ্য:</strong> কোন পাঠ পড়েছেন, কোন পরীক্ষা দিয়েছেন, ফলাফল, বুকমার্ক,
                অগ্রগতি। এগুলো শুধু আপনার পড়াশোনা দেখানোর জন্য।
              </li>
              <li>
                <strong>কারিগরি তথ্য:</strong> ডিভাইস ও ব্রাউজারের সাধারণ তথ্য — নিরাপত্তা ও সাইটের
                গতি ঠিক রাখার জন্য। আমরা আপনার সঠিক অবস্থান (location) সংগ্রহ করি না।
              </li>
              <li>
                <strong>স্টোর, অর্ডার ও বার্তা:</strong> কেনাকাটা বা Pro অর্ডারে আপনার দেওয়া নাম,
                পেমেন্টের মোবাইল নম্বর, TrxID ও পাঠানো নম্বরের শেষ ৩ সংখ্যা; অভিযোগে অভিযোগের
                বিবরণ ও আপনি নিজে আপলোড করা পেমেন্ট-প্রমাণের ছবি (Firebase Storage-এ থাকে);
                আর যোগাযোগ ফর্ম, ভুলের প্রতিবেদন বা শিক্ষক আবেদনে আপনি যা লেখেন। এগুলো শুধু
                অর্ডার যাচাই, ডেলিভারি, অভিযোগ নিষ্পত্তি ও উত্তরের জন্য ব্যবহার হয়।
              </li>
            </ul>
            <p style={{ margin: '10px 0 0' }}>
              <strong>আমরা যা সংগ্রহ করি না:</strong> জাতীয় পরিচয়পত্র (NID) বা পরিচয়-নথির আপলোড,
              মুখের ছবি বা বায়োমেট্রিক, আর কোনো কার্ডের তথ্য। একমাত্র ছবি-আপলোড হলো উপরের
              স্টোর অভিযোগের পেমেন্ট-প্রমাণের ছবি, যা আপনি নিজে বেছে দেন। Eduvelto নিজে কার্ডের তথ্য সংগ্রহ করে
              না: বাংলাদেশে স্টোরের পেমেন্ট বিকাশ/নগদ Send Money-তে হয় (আপনি শুধু TrxID
              জমা দেন), আর নির্বাচিত কিছু পণ্যে Gumroad-এর বাইরের USD চেকআউটও আছে — সেটি
              বেছে নিলে Gumroad তার নিজের গোপনীয়তা নীতি অনুযায়ী আপনার পেমেন্ট ও ডেলিভারির
              তথ্য সংগ্রহ করে।
            </p>
          </>
        ) : lang === 'es' ? (
          <>
            <ul style={{ margin: 0, paddingLeft: 20 }}>
              <li>
                <strong>Datos de la cuenta:</strong> su nombre, dirección de correo electrónico
                y lo que proporciona al registrarse — rama educativa, clase/año, departamento,
                junta/universidad, institución.
              </li>
              <li>
                <strong>Datos de aprendizaje:</strong> qué lecciones ha leído, qué exámenes ha
                realizado, resultados, marcadores y progreso. Solo se usan para mostrar sus estudios.
              </li>
              <li>
                <strong>Datos técnicos:</strong> información general del dispositivo y del
                navegador, para mantener la seguridad y la velocidad del sitio. No recopilamos
                su ubicación exacta.
              </li>
              <li>
                <strong>Tienda, pedidos y mensajes:</strong> el nombre, el número de móvil de
                pago, el TrxID y los últimos 3 dígitos del número remitente que usted aporta en
                una compra o pedido Pro; en una reclamación, su descripción y la imagen de
                comprobante de pago que usted mismo sube (guardada en Firebase Storage); y lo
                que escribe en el formulario de contacto, un informe de error o una solicitud
                de profesor. Solo se usan para verificar el pedido, la entrega, resolver la
                reclamación y responderle.
              </li>
            </ul>
            <p style={{ margin: '10px 0 0' }}>
              <strong>Lo que NO recopilamos:</strong> la Tarjeta Nacional de Identidad (NID) ni
              cargas de documentos de identidad, foto del rostro ni datos biométricos, ni
              información de tarjetas. Eduvelto no recopila datos de tarjetas: los pagos de la
              tienda en Bangladés se hacen con bKash/Nagad Send Money (usted solo envía el
              TrxID), y algunos productos ofrecen además una compra externa en USD gestionada
              por Gumroad; si la elige, Gumroad recopila sus datos de pago y entrega según su
              propia política de privacidad. La única imagen que se sube es el comprobante de
              pago de una reclamación de la tienda, que usted elige enviar.
            </p>
          </>
        ) : (
          <>
            <ul style={{ margin: 0, paddingLeft: 20 }}>
              <li>
                <strong>Account data:</strong> your name, email address, and what you give at
                registration — education stream, class/year, department, board/university, institution.
              </li>
              <li>
                <strong>Learning data:</strong> which lessons you read, which exams you took,
                results, bookmarks, progress. These are only used to show your studies.
              </li>
              <li>
                <strong>Technical data:</strong> general device and browser information — to keep
                security and site speed right. We do not collect your exact location.
              </li>
              <li>
                <strong>Store, orders and messages:</strong> the name, payment mobile number,
                TrxID and last 3 digits of the sending number you provide for a purchase or Pro
                order; for a complaint, its details and the payment-proof image you upload
                yourself (stored in Firebase Storage); and what you write in the contact form,
                an error report or a teacher application. These are used only to verify the
                order, deliver it, resolve the complaint and reply to you.
              </li>
            </ul>
            <p style={{ margin: '10px 0 0' }}>
              <strong>What we do NOT collect:</strong> National Identity Card (NID) or
              identity-document uploads, face photo or biometrics, or any card information.
              The only image upload is the store-complaint payment-proof image described
              above, which you choose to send. Eduvelto itself does
              not collect card details: Bangladesh store payments are made by bKash/Nagad Send
              Money (you submit only the TrxID), and selected products also offer an external
              USD checkout handled by Gumroad — if you choose it, Gumroad collects your payment
              and delivery details under its own privacy policy.
            </p>
          </>
        )}
      </Section>

      <Section bn="২. তথ্য কীভাবে ব্যবহার করি" en="2. How we use your data" es="2. Cómo usamos sus datos">
        {lang === 'bn' ? (
          <>
            <ul style={{ margin: 0, paddingLeft: 20 }}>
              <li>আপনার শ্রেণির সঠিক বই, বিষয়, পাঠ ও পরীক্ষা দেখানো।</li>
              <li>আপনার অগ্রগতি ও ফলাফল সংরক্ষণ ও দেখানো।</li>
              <li>অ্যাকাউন্টের নিরাপত্তা রক্ষা করা ও অপব্যবহার ঠেকানো।</li>
              <li>প্ল্যাটফর্মটি আরও ভালো করা।</li>
            </ul>
            <p style={{ margin: '10px 0 0' }}>
              Eduvelto আপনার অ্যাকাউন্ট বা শেখার তথ্য বিজ্ঞাপনের টার্গেটিংয়ের জন্য
              ব্যবহার করে না। Google-এর স্ক্রিপ্ট ও কুকি সম্পর্কে নিচের ৮ নম্বর অংশে
              আলাদা করে বলা আছে।
            </p>
          </>
        ) : lang === 'es' ? (
          <>
            <ul style={{ margin: 0, paddingLeft: 20 }}>
              <li>Mostrar los libros, asignaturas, lecciones y exámenes adecuados para su clase.</li>
              <li>Guardar y mostrar su progreso y sus resultados.</li>
              <li>Proteger la seguridad de su cuenta y prevenir el uso indebido.</li>
              <li>Mejorar la plataforma.</li>
            </ul>
            <p style={{ margin: '10px 0 0' }}>
              Eduvelto no usa los datos de su cuenta ni de su aprendizaje para la
              segmentación publicitaria. El script y las cookies de Google se explican
              por separado en la sección 8.
            </p>
          </>
        ) : (
          <>
            <ul style={{ margin: 0, paddingLeft: 20 }}>
              <li>Showing the right books, subjects, lessons and exams for your class.</li>
              <li>Saving and showing your progress and results.</li>
              <li>Protecting your account's security and preventing misuse.</li>
              <li>Making the platform better.</li>
            </ul>
            <p style={{ margin: '10px 0 0' }}>
              Eduvelto does not use your account or learning data for advertising
              targeting. Google&apos;s script and cookies are explained separately in
              section 8 below.
            </p>
          </>
        )}
      </Section>

      <Section bn="৩. শিক্ষার্থীর তথ্য কখনো বিক্রি করা হয় না" en="3. Student data is never sold" es="3. Los datos de los estudiantes nunca se venden">
        {lang === 'bn' ? (
          <p style={{ margin: 0 }}>
            <strong>
              আমরা শিক্ষার্থীর ব্যক্তিগত তথ্য কখনো বিক্রি করি না, ভাড়া দিই না, আর মার্কেটিংয়ের
              জন্য কোনো তৃতীয় পক্ষের সঙ্গে ভাগ করি না — কখনোই না।
            </strong>{' '}
            আপনার তথ্য শুধু Eduvelto চালানোর জন্য ব্যবহার হয়। আইনগত বাধ্যবাধকতা ছাড়া আপনার তথ্য
            কারো কাছে দেওয়া হয় না।
          </p>
        ) : lang === 'es' ? (
          <p style={{ margin: 0 }}>
            <strong>
              Nunca vendemos, alquilamos ni compartimos los datos personales de un estudiante
              con terceros con fines de marketing, nunca.
            </strong>{' '}
            Sus datos solo se usan para el funcionamiento de Eduvelto. Sin una obligación legal,
            sus datos no se entregan a nadie.
          </p>
        ) : (
          <p style={{ margin: 0 }}>
            <strong>
              We never sell, rent, or share a student's personal data with any third party for
              marketing — never.
            </strong>{' '}
            Your data is used only to run Eduvelto. Without a legal obligation, your data is
            given to nobody.
          </p>
        )}
      </Section>

      <Section bn="৪. শিশুদের সুরক্ষা ও অভিভাবক" en="4. Child safety and guardians" es="4. Seguridad infantil y tutores">
        {lang === 'bn' ? (
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            <li>
              ১৮ বছরের কম শিক্ষার্থীর অ্যাকাউন্টে অভিভাবকের সম্মতি ও লিংক যেখানে প্রয়োজন, সেখানে
              প্রযোজ্য।
            </li>
            <li>
              অভিভাবক শুধু নিজের সন্তানের অগ্রগতি, ফলাফল ও রুটিন দেখতে পান — অন্য কোনো পরিবারের
              সন্তানের তথ্য কখনো দেখতে পান না।
            </li>
            <li>
              শিশুর ব্যক্তিগত যোগাযোগের তথ্য (ফোন, ইমেইল) অন্য কারো কাছে দেখানো হয় না; ১৮ বছরের কম
              বয়সীদের যোগাযোগের তথ্য সবসময় &ldquo;শুধু আমি&rdquo; থাকে।
            </li>
            <li>শিশুর মুখের ছবি বা বায়োমেট্রিক তথ্য আমরা কখনো সংগ্রহ করি না।</li>
            <li>
              শিক্ষক বা অন্য কেউ শিক্ষার্থীর ব্যক্তিগত বার্তা পড়তে পারে না — ব্যতিক্রমী ক্ষেত্রে
              শুধু লিখিত প্রক্রিয়ায়, মালিকের অনুমোদনে, সীমিত সময়ের জন্য।
            </li>
          </ul>
        ) : lang === 'es' ? (
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            <li>
              Para estudiantes menores de 18 años, el consentimiento y la vinculación del
              tutor se aplican cuando es necesario.
            </li>
            <li>
              Un tutor solo ve el progreso, los resultados y la rutina de su propio hijo,
              nunca los datos del hijo de otra familia.
            </li>
            <li>
              La información de contacto personal de un niño (teléfono, correo electrónico)
              nunca se muestra a nadie; para los menores de 18 años, la información de
              contacto es siempre &ldquo;solo yo&rdquo;.
            </li>
            <li>Nunca recopilamos la foto del rostro ni datos biométricos de un niño.</li>
            <li>
              Ningún profesor ni ninguna otra persona puede leer los mensajes personales de
              un estudiante, excepto en casos excepcionales, solo mediante un proceso escrito,
              con la aprobación del propietario y por un tiempo limitado.
            </li>
          </ul>
        ) : (
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            <li>
              For students under 18, guardian consent and linking apply where needed.
            </li>
            <li>
              A guardian sees only their own child's progress, results and routine — never
              another family's child's data.
            </li>
            <li>
              A child's personal contact information (phone, email) is never shown to anyone
              else; for under-18s, contact information is always &ldquo;only me&rdquo;.
            </li>
            <li>We never collect a child's face photo or biometric data.</li>
            <li>
              No teacher or anyone else can read a student's personal messages — except in
              exceptional cases, only through a written process, with the owner's approval,
              for a limited time.
            </li>
          </ul>
        )}
      </Section>

      <Section bn="৫. বিজ্ঞাপন" en="5. Advertising" es="5. Publicidad">
        {lang === 'bn' ? (
          <>
            <ul style={{ margin: 0, paddingLeft: 20 }}>
              <li>
                <strong>শুধু নন-পার্সোনালাইজড (অ-ব্যক্তিগত) বিজ্ঞাপন:</strong> বিজ্ঞাপন-ইউনিট
                চালু হলে Eduvelto-র কোড শুধু নন-পার্সোনালাইজড, শিশুদের জন্য নিরাপদ ও
                পরিবার-উপযোগী বিজ্ঞাপন অনুরোধ করবে; আমাদের কোড পার্সোনালাইজড বা
                টার্গেটেড বিজ্ঞাপন অনুরোধ করে না।
              </li>
              <li>
                Eduvelto শিক্ষার্থীদের বিজ্ঞাপনের জন্য আলাদাভাবে ট্র্যাক করে না; তবে
                Google-এর স্ক্রিপ্ট লোড হলে Google তার নিজস্ব নীতি অনুযায়ী কারিগরি তথ্য
                প্রক্রিয়া করতে পারে — বিস্তারিত ৮ নম্বর অংশে।
              </li>
              <li>
                <strong>পরীক্ষা চলাকালীন কোনো বিজ্ঞাপন নয়:</strong> পরীক্ষা বা কুইজ চলার সময়
                কোনো বিজ্ঞাপন দেখানো হয় না — প্রশ্নের মাঝখানে কখনো নয়। পরীক্ষা শেষ হওয়ার
                পর ফলাফলের পাতায় নিচের ব্যানার বিজ্ঞাপন থাকতে পারে।
              </li>
              <li>
                <strong>কোথায় বিজ্ঞাপন থাকে:</strong> হোমপেজে উপরের ব্যানার (হিরোর নিচে) ও
                নিচের ব্যানার; লাইব্রেরি ও বইয়ের তালিকার ভেতরে ও শেষে; পাঠের মাঝখানে ও
                শেষে; টুলের ফলাফলের নিচে; নিবন্ধে উপরে, মাঝখানে ও শেষে। AI শিক্ষকের
                উত্তরের ভেতরে, লগইন/রেজিস্ট্রেশন, প্রোফাইল, অ্যাডমিন, কিংবা স্টোরের
                পেমেন্ট/ডাউনলোড পাতায় কোনো বিজ্ঞাপন থাকে না।
              </li>
              <li>
                <strong>প্রতিটি বিজ্ঞাপন স্পষ্টভাবে চেনা যায়:</strong> বিজ্ঞাপনের উপরে
                &ldquo;বিজ্ঞাপন&rdquo; লেখা থাকে, আর কোনো বিজ্ঞাপন ডাউনলোড/পরের ধাপের
                বোতামের মতো দেখতে হয় না। বিজ্ঞাপন না পাওয়া গেলে জায়গাটি ফাঁকা না থেকে
                সরে যায়।
              </li>
            </ul>
            <p style={{ margin: '10px 0 0' }}>
              <em>
                দ্রষ্টব্য: সাইটে এখনো কোনো বিজ্ঞাপন-ইউনিট দেখানো হয় না। তবে শুধু
                যাচাইকরণ কোড নয় — পাবলিক পাতায় পেজ লোডের পর প্রথম স্ক্রল, স্পর্শ বা
                ক্লিকের সময়, অথবা প্রায় ১০ সেকেন্ড পর, Google AdSense-এর
                adsbygoogle.js স্ক্রিপ্ট লোড হয় (অ্যাডমিন, লগইন ও স্টোরের পাতায় হয়
                না), আর ads.txt ফাইলও আছে। এই স্ক্রিপ্ট লোড কুকি ব্যানারের
                &ldquo;গ্রহণ করুন&rdquo; বোতামের উপর নির্ভর করে না। বিজ্ঞাপন-ইউনিট চালু
                হলেও এই নীতিই প্রযোজ্য থাকবে।
              </em>
            </p>
          </>
        ) : lang === 'es' ? (
          <>
            <ul style={{ margin: 0, paddingLeft: 20 }}>
              <li>
                <strong>Solo anuncios no personalizados:</strong> cuando se activen las
                unidades publicitarias, el código de Eduvelto solo solicitará anuncios no
                personalizados, seguros y aptos para toda la familia; nuestro código no
                solicita anuncios personalizados ni dirigidos.
              </li>
              <li>
                Eduvelto no rastrea a los estudiantes por separado para la publicidad; sin
                embargo, cuando se carga el script de Google, Google puede procesar datos
                técnicos según sus propias políticas — véase la sección 8.
              </li>
              <li>
                <strong>Sin anuncios durante los exámenes:</strong> no se muestra ningún anuncio
                mientras se realiza un examen o cuestionario, nunca en medio de las preguntas.
                Una vez terminado el examen, puede aparecer un anuncio de banner inferior en la
                página de resultados.
              </li>
              <li>
                <strong>Dónde aparecen los anuncios:</strong> el banner superior de la página
                principal (debajo del héroe) y el banner inferior; dentro y al final de las
                listas de la biblioteca y de libros; en el medio y al final de las lecciones;
                debajo del resultado de las herramientas; en la parte superior, en el medio y
                al final de los artículos. No hay anuncios dentro de las respuestas del
                Profesor de IA, ni en las páginas de inicio de sesión/registro, perfil,
                administración, ni en el pago/descarga de la tienda.
              </li>
              <li>
                <strong>Cada anuncio es claramente reconocible:</strong> sobre el anuncio se
                escribe &ldquo;বিজ্ঞাপন&rdquo;, y ningún anuncio se parece a un botón de descarga
                o de siguiente paso. Si no hay ningún anuncio disponible, el espacio se colapsa
                en lugar de quedar vacío.
              </li>
            </ul>
            <p style={{ margin: '10px 0 0' }}>
              <em>
                Nota: aún no se muestra ninguna unidad publicitaria en el sitio. Pero no es
                solo un código de verificación: en las páginas públicas, el script
                adsbygoogle.js de Google AdSense se carga con el primer desplazamiento,
                toque o clic después de cargar la página, o unos 10 segundos después (no en
                las páginas de administración, inicio de sesión ni tienda), y también existe
                el archivo ads.txt. Esta carga no depende del botón &ldquo;Aceptar&rdquo; del
                banner de cookies. Cuando comiencen los anuncios, se aplicará esta misma
                política.
              </em>
            </p>
          </>
        ) : (
          <>
            <ul style={{ margin: 0, paddingLeft: 20 }}>
              <li>
                <strong>Only non-personalised ads:</strong> when ad units are switched on,
                Eduvelto&apos;s code will request only non-personalised, safe,
                family-friendly ads; our code does not request personalised or targeted ads.
              </li>
              <li>
                Eduvelto does not separately track students for ads; however, when
                Google&apos;s script loads, Google may process technical data under its own
                policies — see section 8.
              </li>
              <li>
                <strong>No ads during exams:</strong> no ads are shown while an exam or quiz is
                running — never in the middle of questions. After the exam ends, a bottom
                banner ad may appear on the result page.
              </li>
              <li>
                <strong>Where ads appear:</strong> the homepage top banner (below the hero) and
                bottom banner; inside and at the end of library and book lists; in the middle
                and at the end of lessons; below tool results; at the top, middle and end of
                articles. No ads inside AI Teacher answers, or on login/registration, profile,
                admin, or store payment/download pages.
              </li>
              <li>
                <strong>Every ad is clearly recognisable:</strong> &ldquo;Advertisement&rdquo; is
                written above the ad, and no ad looks like a download or next-step button.
                If no ad is available, the space collapses instead of staying empty.
              </li>
            </ul>
            <p style={{ margin: '10px 0 0' }}>
              <em>
                Note: no ad unit is shown on the site yet. But it is not only a verification
                code — on public pages, Google AdSense&apos;s adsbygoogle.js script loads on
                your first scroll, touch or click after the page loads, or about 10 seconds
                after load (not on admin, login or store pages), and the ads.txt file is
                present too. This script load does not depend on the cookie banner&apos;s
                &ldquo;Accept&rdquo; button. When ads start, this same policy will apply.
              </em>
            </p>
          </>
        )}
      </Section>

      <Section bn="৬. AI ও অনুবাদ টুল — তৃতীয় পক্ষের সেবা" en="6. AI and translation tools — third-party services" es="6. Herramientas de IA y traducción — servicios de terceros">
        {lang === 'bn' ? (
          <>
            <p style={{ margin: 0 }}>
              Eduvelto-র চারটি AI টুল — AI PDF Summarizer, AI Math Solver, AI Grammar Checker
              ও AI Resume Tailor — <strong>Google Gemini</strong> ব্যবহার করে। আপনি টুলে যে লেখা
              দেন (PDF থেকে বের করা লেখার অংশ, গণিতের সমস্যা, ব্যাকরণ যাচাইয়ের লেখা, কিংবা
              চাকরির বিজ্ঞাপন ও আপনার দেওয়া বিবরণ) তা Eduvelto-র নিজস্ব Cloudflare Worker
              (eduvelto-ai-proxy) হয়ে Google Gemini-তে পাঠানো হয়, আর উত্তরটি ফিরে আসে।
              তাই <strong>ব্যক্তিগত বা সংবেদনশীল তথ্য — ফোন নম্বর, ঠিকানা, পাসওয়ার্ড,
              পরিচয়পত্রের নম্বর — এই টুলগুলোতে লিখবেন না।</strong>
            </p>
            <p style={{ margin: '10px 0 0' }}>
              <strong>আমাদের দিকে সংরক্ষণ:</strong> Worker-এর কোডে আপনার লেখা বা AI-এর উত্তর
              লগ করা হয় না এবং কোনো ডাটাবেসে রাখা হয় না। শুধু অপব্যবহার ঠেকাতে মেমরিতে
              সাময়িক হার-সীমা (rate limit) গণনা, একই প্রশ্নের উত্তরের সর্বোচ্চ ১০ মিনিটের
              মেমরি-ক্যাশ, আর মোট সংখ্যার হিসাব থাকে। আপনার নিজের ডিভাইসে ব্রাউজারের লোকাল
              স্টোরেজে দৈনিক AI ব্যবহারের গণনা ও আপনার সাম্প্রতিক প্রশ্ন-উত্তরের ক্যাশ থাকতে
              পারে — তা আপনার ডিভাইসেই থাকে। <strong>Google-এর দিকে:</strong> পাঠানো লেখা
              Google কতদিন রাখে বা কীভাবে ব্যবহার করে, তা Google-এর নিজস্ব শর্ত অনুযায়ী হয় —
              এ বিষয়ে আমরা নির্দিষ্ট কোনো সময়সীমা দাবি করি না, কারণ তা আমাদের নিয়ন্ত্রণে নেই।
            </p>
            <p style={{ margin: '10px 0 0' }}>
              <strong>অনুবাদ টুল:</strong> আপনি যে বাক্য অনুবাদ করতে দেন তা প্রথমে{' '}
              <strong>MyMemory</strong> অনুবাদ সেবায় পাঠানো হয়; সেটি উত্তর না দিলে{' '}
              <strong>Google Translate</strong>-এ পাঠানো হতে পারে। এই সেবাগুলো পাঠানো লেখা
              কতদিন রাখে, তাও তাদের নিজস্ব শর্ত অনুযায়ী — আমরা নির্দিষ্ট সময়সীমা দাবি করি না।
              ব্যক্তিগত বা সংবেদনশীল লেখা অনুবাদ টুলেও দেবেন না।
            </p>
            <p style={{ margin: '10px 0 0' }}>
              AI ও অনুবাদের ফলাফল ভুল হতে পারে — গুরুত্বপূর্ণ কাজে নিজে যাচাই করুন। অপব্যবহার
              ঠেকাতে AI টুলে দৈনিক ব্যবহারের সীমা থাকে।
            </p>
          </>
        ) : lang === 'es' ? (
          <>
            <p style={{ margin: 0 }}>
              Las cuatro herramientas de IA de Eduvelto — AI PDF Summarizer, AI Math Solver,
              AI Grammar Checker y AI Resume Tailor — usan <strong>Google Gemini</strong>. El
              texto que usted introduce (texto extraído de un PDF, un problema de matemáticas,
              texto para corregir, o una oferta de empleo y los datos que usted aporta) se envía
              a Google Gemini a través de nuestro propio Cloudflare Worker (eduvelto-ai-proxy),
              y la respuesta vuelve a usted. Por eso,{' '}
              <strong>no escriba información personal ni sensible — número de teléfono,
              dirección, contraseñas ni números de identificación — en estas herramientas.</strong>
            </p>
            <p style={{ margin: '10px 0 0' }}>
              <strong>De nuestro lado:</strong> el código del Worker no registra su texto ni las
              respuestas de la IA, y no los guarda en ninguna base de datos. Solo mantiene en
              memoria límites temporales de uso, una caché en memoria de hasta 10 minutos para
              respuestas a preguntas idénticas, y contadores totales. En su propio dispositivo,
              el almacenamiento local del navegador puede guardar el recuento diario de uso de IA
              y una caché de sus preguntas y respuestas recientes — eso permanece en su
              dispositivo. <strong>Del lado de Google:</strong> cuánto tiempo conserva Google el
              texto enviado y cómo lo usa se rige por las condiciones de Google — no afirmamos
              ningún plazo concreto, porque no está bajo nuestro control.
            </p>
            <p style={{ margin: '10px 0 0' }}>
              <strong>Herramienta de traducción:</strong> la frase que usted traduce se envía
              primero al servicio de traducción <strong>MyMemory</strong>; si no responde, puede
              enviarse a <strong>Google Translate</strong>. Cuánto tiempo conservan esos servicios
              el texto también se rige por sus propias condiciones — no afirmamos ningún plazo
              concreto. No introduzca texto personal ni sensible en la herramienta de traducción.
            </p>
            <p style={{ margin: '10px 0 0' }}>
              Los resultados de la IA y de la traducción pueden ser incorrectos — verifíquelos
              usted mismo para trabajos importantes. Las herramientas de IA tienen un límite de
              uso diario para prevenir abusos.
            </p>
          </>
        ) : (
          <>
            <p style={{ margin: 0 }}>
              Eduvelto&apos;s four AI tools — AI PDF Summarizer, AI Math Solver, AI Grammar
              Checker and AI Resume Tailor — use <strong>Google Gemini</strong>. The text you
              enter in a tool (text extracted from a PDF, a maths problem, text to be checked,
              or a job description and the details you provide) is sent to Google Gemini through
              Eduvelto&apos;s own Cloudflare Worker (eduvelto-ai-proxy), and the answer comes
              back to you. So <strong>do not enter personal or sensitive information — phone
              numbers, addresses, passwords, or identity-document numbers — in these tools.</strong>
            </p>
            <p style={{ margin: '10px 0 0' }}>
              <strong>On our side:</strong> the Worker code does not log your text or the
              AI&apos;s answers, and does not store them in any database. It only keeps, in
              memory, temporary rate-limit counts, a memory cache of answers to identical
              questions for up to 10 minutes, and aggregate totals. On your own device, the
              browser&apos;s local storage may hold your daily AI usage count and a cache of your
              recent questions and answers — that stays on your device.{' '}
              <strong>On Google&apos;s side:</strong> how long Google keeps the text sent to it,
              and how it uses it, is governed by Google&apos;s own terms — we do not claim any
              specific retention period, because it is not under our control.
            </p>
            <p style={{ margin: '10px 0 0' }}>
              <strong>Translation tool:</strong> the sentence you translate is sent first to the{' '}
              <strong>MyMemory</strong> translation service; if it does not answer, it may be
              sent to <strong>Google Translate</strong>. How long those services keep the text is
              likewise governed by their own terms — we do not claim any specific retention
              period. Do not enter personal or sensitive text in the translation tool either.
            </p>
            <p style={{ margin: '10px 0 0' }}>
              AI and translation results can be wrong — check them yourself for important work.
              The AI tools have a daily usage limit to prevent misuse.
            </p>
          </>
        )}
      </Section>

      <Section bn="৭. তথ্যের নিরাপত্তা" en="7. Data security" es="7. Seguridad de los datos">
        {lang === 'bn' ? (
          <p style={{ margin: 0 }}>
            আপনার তথ্য Firebase-এর নিরাপত্তা নিয়ম (Security Rules) ও ভূমিকা-ভিত্তিক অ্যাক্সেস
            (role-based access) দিয়ে সুরক্ষিত থাকে — শিক্ষার্থী শুধু নিজের তথ্য দেখে, শিক্ষক শুধু
            নিজের যাচাইকৃত বিষয় দেখে, আর গুরুত্বপূর্ণ কাজগুলো অডিট লগে থাকে। কোনো সিস্টেমই ১০০%
            নিরাপদ নয় — কোনো সমস্যা দেখলে আমাদের জানান: ahmmizan23@gmail.com।
          </p>
        ) : lang === 'es' ? (
          <p style={{ margin: 0 }}>
            Sus datos están protegidos por las Reglas de Seguridad de Firebase y el acceso
            basado en roles — un estudiante solo ve sus propios datos, un profesor solo ve sus
            propias asignaturas verificadas, y las acciones importantes quedan en el registro
            de auditoría. Ningún sistema es 100 % seguro — si ve un problema, avísenos:
            ahmmizan23@gmail.com.
          </p>
        ) : (
          <p style={{ margin: 0 }}>
            Your data stays protected by Firebase Security Rules and role-based access — a
            student sees only their own data, a teacher sees only their own verified subjects,
            and important actions stay in the audit log. No system is 100% safe — if you see
            a problem, tell us: ahmmizan23@gmail.com.
          </p>
        )}
      </Section>

      <Section bn="৮. কুকি" en="8. Cookies" es="8. Cookies">
        {lang === 'bn' ? (
          <>
            <p style={{ margin: 0 }}>
              Eduvelto লগইন সেশন ও আপনার পছন্দ (যেমন ভাষা ও থিম) সংরক্ষণের জন্য কুকি
              ও লোকাল স্টোরেজ ব্যবহার করে। এর পাশাপাশি দুটি তৃতীয় পক্ষের স্ক্রিপ্ট লোড
              হয়। প্রথমত, পাবলিক পাতায় Google AdSense-এর adsbygoogle.js স্ক্রিপ্ট
              লোড হয় (উপরের ৫ নম্বর অংশে বলা সময়ে); এখনো কোনো বিজ্ঞাপন-ইউনিট
              দেখানো হয় না, তবু স্ক্রিপ্টটি লোড হলে Google তার নিজস্ব নীতি অনুযায়ী
              কারিগরি তথ্য (যেমন IP ঠিকানা, ডিভাইস ও ব্রাউজারের তথ্য) প্রক্রিয়া করতে
              এবং কুকি বসাতে বা পড়তে পারে — তাই আমরা দাবি করি না যে বিজ্ঞাপন-কুকি
              দিয়ে কোনো প্রক্রিয়াকরণ হয় না। বিজ্ঞাপন-ইউনিট চালু হলে আমাদের কোড
              শুধু নন-পার্সোনালাইজড বিজ্ঞাপন অনুরোধ করবে, আর আপনার অ্যাকাউন্ট বা
              শেখার তথ্য দিয়ে টার্গেট করা হবে না। দ্বিতীয়ত, সাইট কীভাবে ব্যবহার হয়
              তা বুঝতে Microsoft Clarity ব্যবহার করা হয় — এটি বেনামি ব্যবহারের তথ্য
              (কোন পেজে ক্লিক ও স্ক্রল হয়) সংগ্রহ করে এবং কুকি বসাতে পারে; আপনার
              নাম, ইমেইল বা পাসওয়ার্ড Clarity-তে পাঠানো হয় না।
            </p>
            <p style={{ margin: '10px 0 0' }}>
              <strong>Google-এর বাধ্যতামূলক প্রকাশনা (DoubleClick DART কুকি):</strong>{' '}
              Eduvelto-র কোড পার্সোনালাইজড বিজ্ঞাপন অনুরোধ করে না — তবু Google-এর
              নিয়ম অনুযায়ী এই তথ্যটি জানানো হচ্ছে। Google-এর বিজ্ঞাপন নেটওয়ার্ক
              DoubleClick DART কুকি ব্যবহার করে — এই কুকির মাধ্যমে Google ও তার অংশীদাররা এই
              সাইটে বা অন্য সাইটে আপনার আগের ভিজিটের ভিত্তিতে বিজ্ঞাপন দেখাতে পারে। আপনি{' '}
              <a href="https://adssettings.google.com" target="_blank" rel="noreferrer">
                Google Ads Settings
              </a>{' '}
              থেকে DART কুকির মাধ্যমে পার্সোনালাইজড বিজ্ঞাপন বন্ধ (opt out) করতে পারেন।
              Google-এর এই প্রকাশনা অনুযায়ী বিজ্ঞাপন-কুকি সম্পর্কে তিনটি কথা হলো: (১)
              Google-সহ তৃতীয় পক্ষের বিজ্ঞাপনদাতারা এই সাইটে বা অন্য সাইটে আপনার আগের
              ভিজিটের ভিত্তিতে বিজ্ঞাপন দেখাতে কুকি ব্যবহার করে; (২) Google-এর
              বিজ্ঞাপন-কুকির ব্যবহারের ফলে Google ও তার অংশীদাররা এই সাইট ও/অথবা অন্য
              সাইটে আপনার ভিজিটের ভিত্তিতে বিজ্ঞাপন দেখাতে পারে; (৩) আপনি{' '}
              <a href="https://adssettings.google.com" target="_blank" rel="noreferrer">
                Google Ads Settings
              </a>{' '}
              ও{' '}
              <a href="https://www.aboutads.info" target="_blank" rel="noreferrer">
                www.aboutads.info
              </a>{' '}
              থেকে পার্সোনালাইজড বিজ্ঞাপন বন্ধ (opt out) করতে পারেন।
            </p>
          </>
        ) : lang === 'es' ? (
          <>
            <p style={{ margin: 0 }}>
              Eduvelto usa cookies y almacenamiento local para guardar su sesión de inicio
              de sesión y sus preferencias (como el idioma y el tema). Además se cargan dos
              scripts de terceros. Primero, en las páginas públicas se carga el script
              adsbygoogle.js de Google AdSense (en el momento indicado en la sección 5);
              aún no se muestra ninguna unidad publicitaria, pero cuando el script se
              carga, Google puede procesar datos técnicos (como la dirección IP y datos del
              dispositivo y del navegador) y colocar o leer cookies según sus propias
              políticas — por eso no afirmamos que no haya ningún procesamiento con cookies
              publicitarias. Cuando se activen las unidades publicitarias, nuestro código
              solo solicitará anuncios no personalizados, sin segmentación con los datos de
              su cuenta o aprendizaje. Segundo, se usa Microsoft Clarity para entender cómo
              se usa el sitio: recoge información anónima de uso (qué páginas se pulsan y se
              desplazan) y puede colocar cookies; su nombre, correo electrónico y contraseña
              nunca se envían a Clarity.
            </p>
            <p style={{ margin: '10px 0 0' }}>
              <strong>Divulgación obligatoria de Google (cookie DoubleClick DART):</strong>{' '}
              el código de Eduvelto no solicita anuncios personalizados; aun así, esta
              información se ofrece porque Google lo exige. La red publicitaria de Google usa la
              cookie DoubleClick DART — a través de esta cookie, Google y sus socios pueden
              mostrar anuncios basados en sus visitas anteriores a este sitio o a otros sitios.
              Puede desactivar la publicidad personalizada mediante la cookie DART en{' '}
              <a href="https://adssettings.google.com" target="_blank" rel="noreferrer">
                Google Ads Settings
              </a>
              . Según esta divulgación de Google, los tres puntos sobre las cookies
              publicitarias son: (1) los proveedores externos, incluido Google, usan cookies para
              mostrar anuncios basados en las visitas anteriores del usuario a este sitio o a
              otros sitios; (2) el uso de las cookies publicitarias por parte de Google permite
              que Google y sus socios muestren anuncios basados en las visitas a este sitio y/u
              otros sitios; (3) puede desactivar la publicidad personalizada en{' '}
              <a href="https://adssettings.google.com" target="_blank" rel="noreferrer">
                Google Ads Settings
              </a>{' '}
              y{' '}
              <a href="https://www.aboutads.info" target="_blank" rel="noreferrer">
                www.aboutads.info
              </a>
              .
            </p>
          </>
        ) : (
          <>
            <p style={{ margin: 0 }}>
              Eduvelto uses cookies and local storage to save your login session and your
              preferences (such as language and theme). Two third-party scripts load as
              well. First, on public pages Google AdSense&apos;s adsbygoogle.js script
              loads (at the time described in section 5); no ad unit is shown yet, but when
              the script loads Google may process technical data (such as IP address and
              device and browser information) and set or read cookies under its own
              policies — so we do not claim that no advertising-cookie processing happens.
              When ad units are switched on, our code will request only non-personalised
              ads, with no targeting using your account or learning data. Second, Microsoft
              Clarity is used to understand how the site is used — it collects anonymous
              usage information (which pages are clicked and scrolled) and may set cookies;
              your name, email or password is never sent to Clarity.
            </p>
            <p style={{ margin: '10px 0 0' }}>
              <strong>Google&apos;s required disclosure (DoubleClick DART cookie):</strong>{' '}
              Eduvelto&apos;s code does not request personalised ads — this disclosure is
              still given because Google requires it. Google&apos;s advertising network
              uses the DoubleClick DART cookie — through this cookie, Google and its
              partners can serve ads based on your prior visits to this site or other
              sites. You can opt out of personalised advertising via the DART cookie
              in{' '}
              <a href="https://adssettings.google.com" target="_blank" rel="noreferrer">
                Google Ads Settings
              </a>
              . Under this Google disclosure, the three points about advertising cookies
              are: (1)
              third-party vendors, including Google, use cookies to serve ads based on a
              user's prior visits to this site or other sites; (2) Google's use of
              advertising cookies enables it and its partners to serve ads based on visits
              to this site and/or other sites; (3) you may opt out of personalised
              advertising from{' '}
              <a href="https://adssettings.google.com" target="_blank" rel="noreferrer">
                Google Ads Settings
              </a>{' '}
              and{' '}
              <a href="https://www.aboutads.info" target="_blank" rel="noreferrer">
                www.aboutads.info
              </a>
              .
            </p>
          </>
        )}
        <p style={{ margin: '10px 0 0' }}>
          {lang === 'bn' ? (
            <>
              <strong>কুকি ব্যানার ও EEA/UK সম্মতি:</strong> সাইটে প্রথমবার এলে একটি কুকি
              ব্যানার দেখা যায়; &ldquo;গ্রহণ করুন&rdquo; চাপলে আপনার পছন্দ ব্রাউজারে সংরক্ষিত
              থাকে। এই ব্যানারটি Google AdSense-এর স্ক্রিপ্ট বা Microsoft Clarity লোড হওয়া
              আটকায় না। EEA, UK ও Switzerland-এর দর্শকদের জন্য Google-সার্টিফাইড
              consent management platform (CMP)-এর সম্মতি-বার্তা চালু আছে — সেখানে
              &ldquo;সম্মতি দিচ্ছি না&rdquo; (Do not consent) বিকল্পসহ নিজের পছন্দ জানানো যায়।
              অন্য অঞ্চলের দর্শকদের এই বার্তাটি নাও দেখাতে পারে।
            </>
          ) : lang === 'es' ? (
            <>
              <strong>Banner de cookies y consentimiento EEA/Reino Unido:</strong> en su primera
              visita aparece un banner de cookies; al pulsar &ldquo;Aceptar&rdquo;, su elección se
              guarda en el navegador. Este banner no impide que se carguen el script de Google
              AdSense ni Microsoft Clarity. Para visitantes del EEA, el Reino Unido y Suiza está
              activo el mensaje de consentimiento de la plataforma de gestión del consentimiento
              (CMP) certificada por Google, con opción de no consentir. Es posible que los
              visitantes de otras regiones no vean ese mensaje.
            </>
          ) : (
            <>
              <strong>Cookie banner and EEA/UK consent:</strong> on your first visit a cookie
              banner appears; pressing &ldquo;Accept&rdquo; saves your choice in the browser. This
              banner does not stop the Google AdSense script or Microsoft Clarity from loading.
              For visitors in the EEA, the UK and Switzerland, Google&apos;s certified consent
              management platform (CMP) consent message is in place, including a
              &ldquo;Do not consent&rdquo; option. Visitors in other regions may not see that
              message.
            </>
          )}
        </p>
      </Section>

      <Section bn="৯. আপনার অধিকার" en="9. Your rights" es="9. Sus derechos">
        {lang === 'bn' ? (
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            <li>আপনার তথ্য দেখতে, ঠিক করতে বা মুছতে চাইলে আমাদের লিখুন।</li>
            <li>
              অ্যাকাউন্ট মুছতে চাইলে ইমেইলে অনুরোধ করুন — আপনার শেখার তথ্যসহ অ্যাকাউন্ট মুছে দেওয়া
              হবে।
            </li>
            <li>কোনো তথ্য ভুল থাকলে আমাদের জানালে তা ঠিক করে দেওয়া হবে।</li>
          </ul>
        ) : lang === 'es' ? (
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            <li>Escríbanos si desea ver, corregir o eliminar sus datos.</li>
            <li>
              Para eliminar su cuenta, solicítelo por correo electrónico — su cuenta se
              eliminará junto con sus datos de aprendizaje.
            </li>
            <li>Si algún dato es incorrecto, avísenos y se corregirá.</li>
          </ul>
        ) : (
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            <li>Write to us if you want to see, correct or delete your data.</li>
            <li>
              To delete your account, request by email — your account will be deleted along
              with your learning data.
            </li>
            <li>If any data is wrong, tell us and it will be corrected.</li>
          </ul>
        )}
      </Section>

      <Section bn="১০. নীতির পরিবর্তন" en="10. Changes to this policy" es="10. Cambios en esta política">
        {lang === 'bn' ? (
          <p style={{ margin: 0 }}>
            এই নীতি বদলালে নতুন সংস্করণ এখানেই প্রকাশ করা হবে, তারিখসহ। বড় কোনো পরিবর্তন হলে
            অ্যাকাউন্টধারীদের জানানো হবে।
          </p>
        ) : lang === 'es' ? (
          <p style={{ margin: 0 }}>
            Si esta política cambia, la nueva versión se publicará aquí, con la fecha. Se
            informará a los titulares de cuentas sobre cualquier cambio importante.
          </p>
        ) : (
          <p style={{ margin: 0 }}>
            If this policy changes, the new version will be published here, with the date.
            Account holders will be told about any big change.
          </p>
        )}
      </Section>

      <Section bn="১১. যোগাযোগ" en="11. Contact" es="11. Contacto">
        {lang === 'bn' ? (
          <p style={{ margin: 0 }}>
            গোপনীয়তা নিয়ে কোনো প্রশ্ন থাকলে লিখুন: <strong>ahmmizan23@gmail.com</strong>
            <br />
            Eduvelto — Founder &amp; CEO: Ali Hasan Mohammed Mizan
          </p>
        ) : lang === 'es' ? (
          <p style={{ margin: 0 }}>
            ¿Preguntas sobre privacidad? Escríbanos: <strong>ahmmizan23@gmail.com</strong>
            <br />
            Eduvelto — Fundador y CEO: Ali Hasan Mohammed Mizan
          </p>
        ) : (
          <p style={{ margin: 0 }}>
            Questions about privacy? Write to: <strong>ahmmizan23@gmail.com</strong>
            <br />
            Eduvelto — Founder &amp; CEO: Ali Hasan Mohammed Mizan
          </p>
        )}
      </Section>
    </PageShell>
  );
}
