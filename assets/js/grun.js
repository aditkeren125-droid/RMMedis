// ============================================================
// grun.js — Pengganti "google.script.run" (Google Apps Script)
// Meniru API google.script.run agar seluruh kode JS asli
// (form.js / app.js hasil konversi Form.html & Index.html)
// bisa jalan TANPA PERUBAHAN, cukup memanggil api.php via fetch.
// ============================================================
(function () {
  const API_URL = "api.php";

  function buildPayload(args) {
    if (args.length === 0) return {};
    if (args.length === 1) {
      const a = args[0];
      if (a !== null && typeof a === "object" && !Array.isArray(a)) {
        return a; // objek -> dikirim langsung (mis. simpanPengkajianRI(data))
      }
      return [a]; // primitif tunggal -> dibungkus array (mis. getPengkajianByRM(noRM))
    }
    return args; // multi-argumen -> array (mis. loginUser(u, p))
  }

  function callAction(action, args, onSuccess, onFailure) {
    const payload = buildPayload(args);
    const body = "action=" + encodeURIComponent(action) +
                 "&data=" + encodeURIComponent(JSON.stringify(payload));

    fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body,
    })
      .then(function (resp) {
        // Selalu coba baca body sebagai JSON, walau status bukan 200 —
        // karena api.php kita tetap mengembalikan JSON valid untuk kode 500
        // (berisi pesan error yang jelas), bukan hanya untuk sukses.
        return resp.json().catch(function () {
          throw new Error("HTTP " + resp.status + " — server tidak mengembalikan JSON yang valid.");
        });
      })
      .then(function (data) {
        if (onSuccess) onSuccess(data);
      })
      .catch(function (err) {
        if (onFailure) onFailure(err);
        else console.error("[grun] Error memanggil '" + action + "':", err);
      });
  }

  function makeRunner(onSuccess, onFailure) {
    return new Proxy(
      {},
      {
        get: function (target, prop) {
          if (prop === "withSuccessHandler") {
            return function (cb) { return makeRunner(cb, onFailure); };
          }
          if (prop === "withFailureHandler") {
            return function (cb) { return makeRunner(onSuccess, cb); };
          }
          // properti lain dianggap nama fungsi backend (action)
          return function () {
            const args = Array.prototype.slice.call(arguments);
            callAction(prop, args, onSuccess, onFailure);
          };
        },
      }
    );
  }

  window.google = {
    script: {
      run: makeRunner(null, null),
    },
  };
})();
