    function acIcon(key, size = 20) {
      const shapes = {
        home:'<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/>',
        people:'<circle cx="9" cy="8" r="4"/><path d="M2 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2m0-17a4 4 0 0 1 0 8m2 2a5 5 0 0 1 4 5v2"/>',
        book:'<path d="M12 6q-4-3-10-2v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15"/>',
        chart:'<path d="M3 3v18h18m-14-5v-5m5 5V5m5 11V8"/>',
        medal:'<path d="m8 10-5-8h6l3 5 3-5h6l-5 8"/><circle cx="12" cy="15" r="7"/><path d="m9 15 2 2 4-4"/>',
        calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-13 5h2m4 0h2"/>',
        settings:'<path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2.5"/><circle cx="15" cy="17" r="2.5"/>',
        exit:'<path d="M10 4H3v16h7m-1-8h12m-5-5 5 5-5 5"/>',
        plus:'<path d="M12 4v16M4 12h16"/>',
        card:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
        chat:'<path d="M5 3h14q3 0 3 3v9q0 3-3 3H9l-6 4V6q0-3 2-3Zm2 6h10m-10 4h6"/>',
        edit:'<path d="m4 16-1 5 5-1L21 7l-4-4L4 16Zm10-10 4 4"/>',
        eye:'<path d="M2 12q10-16 20 0-10 16-20 0Z"/><circle cx="12" cy="12" r="3.5"/>',


        search: '<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
        right: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
        down: '<path d="m6 9 6 6 6-6"/>',
        back: '<path d="m15 5-7 7 7 7"/>',
        next: '<path d="m9 5 7 7-7 7"/>',
        pin: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.75"/>',
        seal: '<path fill="currentColor" stroke="none" d="M9.2 2a4 4 0 0 1 5.6 0 4.2 4.2 0 0 0 2.5 1.1 4 4 0 0 1 3.6 3.6A4.2 4.2 0 0 0 22 9.2a4 4 0 0 1 0 5.6 4.2 4.2 0 0 0-1.1 2.5 4 4 0 0 1-3.6 3.6 4.2 4.2 0 0 0-2.5 1.1 4 4 0 0 1-5.6 0 4.2 4.2 0 0 0-2.5-1.1 4 4 0 0 1-3.6-3.6A4.2 4.2 0 0 0 2 14.8a4 4 0 0 1 0-5.6 4.2 4.2 0 0 0 1.1-2.5 4 4 0 0 1 3.6-3.6A4.2 4.2 0 0 0 9.2 2Z"/><path d="m7.8 12 2.8 2.8 5.8-6.1" stroke="white" stroke-width="2.3"/>',
        check: '<path d="m5 12 4.5 4.5L19 7"/>',
        file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 12h8m-8 5h6"/>',
        close: '<path d="m6 6 12 12M6 18 18 6"/>',
        video: '<rect x="2" y="5" width="14" height="14" rx="3"/><path d="m16 10 6-3v10l-6-3"/>',
        play: '<rect x="2" y="4.5" width="20" height="15" rx="4"/><path d="m10 9 5 3-5 3z"/>',
        mic: '<rect x="8" y="2" width="8" height="13" rx="4"/><path d="M5 10v1a7 7 0 0 0 14 0v-1m-7 8v4m-3 0h6"/>',
        clock: '<circle cx="12" cy="12" r="9.25"/><path d="M12 6.5V12l4 2"/>',
        upload: '<path d="M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4m-8 0V3m-5 5 5-5 5 5"/>',
        award: '<circle cx="12" cy="9" r="7"/><path d="m7 14-1 8 6-3 6 3-1-8M9 9l2 2 4-4"/>',
        info: '<circle cx="12" cy="12" r="9.5"/><path d="M12 16v-5m0-3h.01"/>',
        world: '<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4" ry="9.5"/><path d="M3 12h18"/>'
      };
      return `<svg class="ac-icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shapes[key]}</svg>`;
    }

    function acWaves(small = false) {
      const count = small ? 12 : 32;
      const curves = Array.from({length:count}, (_, i) => {
        const y = i / (count - 1);
        const d = small
          ? `M-5 ${49+y*42} C105 ${9+y*39} 240 ${173-y*90} 410 ${32+y*55}`
          : `M-10 ${270-y*32} C155 ${310-y*260} 250 ${40+y*342} 424 ${148+y*45} S644 ${5+y*298} 790 ${52+y*157}`;
        return `<path d="${d}"/>`;
      }).join("");
      return `<svg aria-hidden="true" class="ac-waves" viewBox="0 0 ${small ? "400 140" : "780 300"}" preserveAspectRatio="none" fill="none" stroke="currentColor" stroke-width="${small ? .95 : 1.1}">${curves}</svg>`;
    }

    function acMedal() {
      const rim = Array.from({length:96}, (_, i) => `<path d="M0 -103v${i % 4 ? 3 : 6}" transform="rotate(${i * 3.75})"/>`).join("");
      const leaf = Array.from({length:8}, (_, i) => `<path transform="rotate(${i*12})" d="M0 57Q-8 48 -15 50Q-10 57 0 57M0 58Q-7 65 -15 62Q-9 58 0 58"/>`).join("");
      return `<svg class="ac-medal" aria-hidden="true" viewBox="-124 -124 248 248">
        <defs>
          <linearGradient id="ac-metal" x2=".86" y2=".94"><stop stop-color="#8dc8ff"/><stop offset=".24" stop-color="#fff"/><stop offset=".51" stop-color="#91bce1"/><stop offset=".79" stop-color="#f7ffff"/><stop offset="1" stop-color="#609dce"/></linearGradient>
          <linearGradient id="ac-enamel" x1="0" y1="0" x2=".85" y2="1"><stop stop-color="#3275cd"/><stop offset=".67" stop-color="#102f77"/><stop offset="1" stop-color="#0a2057"/></linearGradient>
          <radialGradient id="ac-center" cx=".35" cy=".2" r=".9"><stop stop-color="#0e91d4"/><stop offset="1" stop-color="#183983"/></radialGradient>
          <path id="ac-arc-a" d="M-82 0a82 82 0 0 1 164 0"/>
          <path id="ac-arc-b" d="M-92 0a92 92 0 0 0 184 0"/>
          <path id="ac-star" d="m0-5.5 1.7 3.7 4 .3-3.1 2.9 1 4L0 3.2-3.6 5.4l1-4-3.1-2.9 4-.3Z"/>
        </defs>
        <circle r="112" fill="#062764"/><circle r="110" fill="url(#ac-enamel)" stroke="url(#ac-metal)" stroke-width="5"/>
        <circle r="106" stroke="#b8eaff" stroke-width="1" fill="none"/>
        <g stroke="#b1dbff" stroke-width="1.2">${rim}</g>
        <circle r="72.5" fill="url(#ac-center)" stroke="url(#ac-metal)" stroke-width="2.5"/>
        <circle r="68" fill="none" stroke="#94dcff" stroke-opacity=".7"/>
        <g text-anchor="middle" fill="#f4ffff" font-family="Arial, sans-serif" font-weight="700">
          <text font-size="16" letter-spacing="3.3"><textPath href="#ac-arc-a" startOffset="50%">CIORATORIA</textPath></text>
          <text font-size="14.3" letter-spacing="2.8"><textPath href="#ac-arc-b" startOffset="50%">ACREDITACIÓN</textPath></text>
        </g>
        <g fill="url(#ac-metal)"><use href="#ac-star" x="-86"/><use href="#ac-star" x="86"/></g>
        <g fill="#b4eaff" transform="translate(-1 -1) rotate(6)">${leaf}</g>
        <g fill="#b4eaff" transform="translate(1 -1) scale(-1 1) rotate(6)">${leaf}</g>
        <g fill="url(#ac-metal)">
          <rect x="-15" y="-38" width="30" height="50" rx="15"/>
          <path d="M-25-9v6a25 25 0 0 0 50 0v-6M0 23v12m-12 0h24" fill="none" stroke="url(#ac-metal)" stroke-width="5" stroke-linecap="round"/>
        </g>
        <path stroke="#2660a3" stroke-width="2.8" stroke-linecap="round" d="M-15-23h7m-7 7h7m-7 7h7m23-14H8m7 7H8m7 7H8"/>
        <g transform="translate(77 76)"><circle r="31" stroke="white" stroke-width="4" fill="#00a9e5"/><path d="m-14 0 9 9 19-20" fill="none" stroke="white" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/></g>
      </svg>`;
    }

    function renderRatingPanel(ratings, compact = false) {
      const axes = state.ratingDimensions.map((dimension,index) => ({
        label: escapeHtml(dimension.label), score: ratingValue(ratings,dimension.id),
        number: String(index + 1).padStart(2,"0")
      }));
      const overall = ratingOverall(ratings);
      const position = (i, radius) => {
        const angle = Math.PI * (2 * i / axes.length - .5);
        return [(150 + Math.cos(angle) * radius).toFixed(2),(154 + Math.sin(angle) * radius).toFixed(2)];
      };
      const polygon = level => axes.map((axis,i) => position(i,1.12 * (level ?? axis.score)).join(",")).join(" ");
      const rings = [100,80,60,40,20].map(value => `<polygon points="${polygon(value)}" class="ac-ring"/>`).join("");
      const spokes = axes.map((_,i) => `<path d="M150 154L${position(i,112).join(" ")}" class="ac-spoke"/>`).join("");
      const markers = axes.map((axis,i) => {
        const [x,y] = position(i,axis.score * 1.12);
        const [tx,ty] = position(i,137);
        return `<g class="ac-axis" data-axis="${i}"><title>${axis.label} · ${axis.score}/100</title>
          <circle cx="${x}" cy="${y}" r="5" class="ac-point"/>
          <circle cx="${tx}" cy="${ty}" r="14.5" class="ac-number"/>
          <text x="${tx}" y="${ty}" dy=".35em">${axis.number}</text></g>`;
      }).join("");
      const bars = axes.map((axis,i) => `<button type="button" class="ac-attribute" data-axis="${i}" aria-pressed="false">
        <span class="ac-order">${axis.number}</span><span class="ac-attr-name">${axis.label}</span><b>${axis.score}</b>
        <span class="ac-meter"><span style="width:${axis.score}%"></span></span></button>`).join("");
      const hub = axes.every(axis => axis.score >= 36);
      const gradient = compact ? "ac-detail-area" : "ac-own-area";
      return `<section class="ac-skills ${compact ? "ac-skills-detail" : "card"}">
        <div class="ac-skills-title"><h2>Mapa de habilidades</h2><span>${hub ? "Escala de 0 a 100" : "Global · " + overall + "/100"}</span></div>
        <div class="ac-skills-view">
          <svg class="ac-radar" viewBox="-3 -3 306 288" role="img" aria-label="Perfil de oratoria, promedio de ${overall} sobre 100">
            <defs><linearGradient id="${gradient}" x1=".1" y1=".15" x2=".8" y2="1">
              <stop stop-color="#40d5fc" stop-opacity=".64"/><stop offset="1" stop-color="#344bbf" stop-opacity=".38"/>
            </linearGradient></defs>
            ${rings}${spokes}<polygon fill="url(#${gradient})" points="${polygon()}" class="ac-area"/>${markers}
            ${hub ? `<circle cx="150" cy="154" r="33" class="ac-center"/>
              <text x="150" y="158" class="ac-average">${overall}</text><text x="150" y="173" class="ac-average-label">GLOBAL</text>` : ""}
          </svg>
          <div class="ac-attributes">${bars}</div>
        </div>
        <p class="ac-note">${acIcon("info",16)} Puntuaciones de muestra. El valor global es el promedio de los atributos.</p>
      </section>`;
    }

    function bindAcRadar(scope) {
      const panel = scope.querySelector(".ac-skills");
      if (!panel) return;
      let selected = null;
      const controls = [...panel.querySelectorAll("[data-axis]")];
      const focusAxis = id => controls.forEach(control => control.classList.toggle("is-active",control.dataset.axis === id));
      controls.forEach(control => {
        const id = control.dataset.axis;
        control.addEventListener("pointerenter", () => focusAxis(id));
        control.addEventListener("pointerleave", () => focusAxis(selected));
        control.addEventListener("focus", () => focusAxis(id));
        control.addEventListener("blur", () => focusAxis(selected));
        control.addEventListener("click", () => {
          selected = selected === id ? null : id;
          focusAxis(selected);
          panel.querySelectorAll(".ac-attribute").forEach(button => button.setAttribute("aria-pressed",String(button.dataset.axis === selected)));
        });
      });
    }

