import type { Locale } from "../i18n/types";
import { toolkitItems } from "./toolkit";

export function workbench(locale: Locale) {
  const copy = (en: string, id: string) => (locale === "id" ? id : en);
  function tool(id: string, en: string, idText: string) {
    const mark = toolkitItems.find((item) => item.id === id);
    if (!mark) throw new Error(`Missing Toolkit item ${id}`);
    return { ...mark, note: copy(en, idText) };
  }
  return {
    rows: [
      {
        id: "build",
        label: copy("Build", "Pengembangan"),
        caption: copy("Languages, frameworks & data", "Bahasa, framework & data"),
        items: [
          tool(
            "laravel",
            "A PHP framework for building web apps with routing, authentication and database tools.",
            "Framework PHP untuk membuat aplikasi web dengan fitur pengaturan rute, autentikasi, dan akses basis data."
          ),
          tool(
            "javascript",
            "A programming language that makes pages respond to clicks, update content and fetch data.",
            "Bahasa pemrograman untuk merespons klik, memperbarui tampilan, dan mengambil data di web."
          ),
          tool(
            "astro",
            "A web framework that turns components into HTML and loads JavaScript where interactions need it.",
            "Framework web yang mengubah komponen menjadi HTML dan memuat JavaScript untuk bagian interaktif."
          ),
          tool(
            "typescript",
            "JavaScript with a type system that catches mismatched data before the code runs.",
            "JavaScript dengan sistem tipe untuk mendeteksi ketidaksesuaian data sebelum kode dijalankan."
          ),
          tool(
            "php",
            "A server-side language for handling requests, processing forms and generating web pages.",
            "Bahasa pemrograman di server untuk menangani permintaan, memproses formulir, dan membuat halaman web."
          ),
          tool(
            "tailwind",
            "A CSS framework with small utility classes for layout, spacing, typography and responsive design.",
            "Framework CSS dengan kelas utilitas untuk mengatur tata letak, jarak, tipografi, dan tampilan responsif."
          ),
          tool(
            "gsap",
            "An animation library for controlling motion, timing and sequences in the browser.",
            "Pustaka animasi untuk mengatur gerakan, durasi, dan urutan animasi di browser."
          ),
          tool(
            "mysql",
            "A relational database that stores data in linked tables and uses SQL to query it.",
            "Basis data relasional yang menyimpan data dalam tabel yang saling terhubung dan menggunakan SQL untuk mengaksesnya."
          ),
          tool(
            "sqlite",
            "A SQL database engine that runs inside an app and saves data in a single file.",
            "Basis data SQL yang menyimpan data dalam satu berkas dan berjalan langsung di aplikasi tanpa server terpisah."
          ),
        ],
      },
      {
        id: "tools",
        label: copy("Workflow", "Alur kerja"),
        caption: copy("From sketches to deployment", "Dari sketsa hingga rilis"),
        items: [
          tool(
            "vscode",
            "A code editor with built-in debugging, a terminal and extensions for different languages.",
            "Editor kode dengan fitur pencarian bug, terminal, dan ekstensi untuk berbagai bahasa pemrograman."
          ),
          tool(
            "git",
            "A version control system for tracking changes, working on branches and merging edits.",
            "Sistem kontrol versi untuk melacak perubahan, bekerja di cabang terpisah, dan menggabungkan kode."
          ),
          tool(
            "github",
            "A platform for hosting Git repositories, reviewing changes and tracking issues with a team.",
            "Platform untuk menyimpan repositori Git, meninjau perubahan, dan mencatat masalah bersama tim."
          ),
          tool(
            "laragon",
            "A local development environment for running web servers, PHP and databases on Windows.",
            "Lingkungan pengembangan lokal untuk menjalankan server web, PHP, dan basis data di Windows."
          ),
          tool(
            "figma",
            "A collaborative design tool for sketching interfaces and testing interactive prototypes.",
            "Alat desain kolaboratif untuk merancang antarmuka dan menguji prototipe interaktif."
          ),
          tool(
            "vercel",
            "A hosting platform that builds web apps from Git and creates previews for proposed changes.",
            "Platform hosting yang membangun aplikasi web dari Git dan menyediakan pratinjau perubahan."
          ),
          tool(
            "cloudflare",
            "A network platform for hosting sites, caching content and filtering unwanted traffic.",
            "Platform jaringan untuk menghosting situs, menyimpan cache konten, dan menyaring lalu lintas yang tidak diinginkan."
          ),
        ],
      },
      {
        id: "ai",
        label: copy("AI-assisted", "Bantuan AI"),
        caption: copy("Drafts & review", "Draf & tinjauan"),
        items: [
          tool(
            "antigravity",
            "A development environment where AI agents can plan changes, edit code and run checks.",
            "Lingkungan pengembangan dengan agen AI yang dapat merencanakan perubahan, menyunting kode, dan menjalankan pengujian."
          ),
          tool(
            "copilot",
            "An AI coding assistant that suggests code, explains functions and helps write tests.",
            "Asisten AI yang menyarankan kode, menjelaskan fungsi, dan membantu menulis pengujian."
          ),
        ],
      },
    ],
    exploring: [
      tool(
        "python",
        "A programming language for automation, data analysis and building applications.",
        "Bahasa pemrograman untuk otomatisasi, analisis data, dan pengembangan aplikasi."
      ),
      tool(
        "docker",
        "A tool for packaging apps and their dependencies into portable containers.",
        "Alat untuk mengemas aplikasi beserta dependensinya ke dalam container yang mudah dipindahkan."
      ),
      tool(
        "ml",
        "A branch of AI that trains models to recognize patterns in data.",
        "Cabang AI yang melatih model untuk mengenali pola dalam data."
      ),
      tool(
        "ai",
        "A field of computing that develops systems for tasks such as understanding language and recognizing images.",
        "Bidang komputasi yang mengembangkan sistem untuk memahami bahasa, mengenali gambar, dan tugas sejenis."
      ),
      tool(
        "hermes-agent",
        "An open-source AI agent that uses tools to automate multi-step tasks.",
        "Agen AI sumber terbuka yang memakai berbagai alat untuk mengotomatiskan tugas bertahap."
      ),
    ],
  };
}
