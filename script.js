console.log("PokéDex Battle iniciada!");
const pokemonSearch = document.getElementById("pokemonSearch");
const searchButton = document.getElementById("searchButton");
const voiceButton = document.getElementById("voiceButton");
const pokemonList = document.getElementById("pokemonList");
const voiceStatus = document.getElementById("voiceStatus");
const bootScreen = document.getElementById("bootScreen");
const powerButton = document.getElementById("powerButton");
const openCameraButton = document.getElementById("openCameraButton");
const captureButton = document.getElementById("captureButton");
const closeCameraButton = document.getElementById("closeCameraButton");
const cameraArea = document.getElementById("cameraArea");
const cameraVideo = document.getElementById("cameraVideo");
const cameraCanvas = document.getElementById("cameraCanvas");
const cameraStatus = document.getElementById("cameraStatus");
const cameraPanel = document.querySelector(".camera-panel");
let identificadorFala = 0;
let cameraStream = null;
let listaNomesPokemon = null;
let cameraOcupada = false;

// LIGAR A POKÉDEX
powerButton.addEventListener("click", async function() {
  powerButton.disabled = true;
  powerButton.textContent = "INICIALIZANDO...";
  bootScreen.classList.add("booting");
  document.querySelector(".pokedex").classList.add("powered");
  await tocarSomInicializacao();
  await new Promise(resolve => setTimeout(resolve, 1200));
  bootScreen.classList.add("off");
  console.log("PokéDex Battle inicializada!");
});

// SOM DE INICIALIZAÇÃO
async function tocarSomInicializacao() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;
  const audio = new AudioContext();
  if (audio.state === "suspended") {
    await audio.resume();
  }
  const notas = [
    { frequencia: 440, tempo: 0 },
    { frequencia: 660, tempo: 0.25 },
    { frequencia: 880, tempo: 0.5 },
    { frequencia: 1200, tempo: 0.8 }
  ];
  notas.forEach(function(nota) {
    const oscilador = audio.createOscillator();
    const volume = audio.createGain();
    oscilador.type = "square";
    oscilador.frequency.value = nota.frequencia;
    volume.gain.setValueAtTime(0.0001, audio.currentTime + nota.tempo);
    volume.gain.exponentialRampToValueAtTime(0.07, audio.currentTime + nota.tempo + 0.04);
    volume.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + nota.tempo + 0.2);
    oscilador.connect(volume);
    volume.connect(audio.destination);
    oscilador.start(audio.currentTime + nota.tempo);
    oscilador.stop(audio.currentTime + nota.tempo + 0.22);
  });
  await new Promise(resolve => setTimeout(resolve, 1300));
  await audio.close();
}

// BUSCA PELO BOTÃO
searchButton.addEventListener("click", function() {
  buscarPokemon(pokemonSearch.value);
});

// BUSCA PRESSIONANDO ENTER
pokemonSearch.addEventListener("keydown", function(event) {
  if (event.key === "Enter") {
    buscarPokemon(pokemonSearch.value);
  }
});

// TRADUZIR OS TIPOS
function traduzirTipo(tipo) {
  const tipos = {
    normal: "Normal",
    fire: "Fogo",
    water: "Água",
    electric: "Elétrico",
    grass: "Grama",
    ice: "Gelo",
    fighting: "Lutador",
    poison: "Veneno",
    ground: "Terrestre",
    flying: "Voador",
    psychic: "Psíquico",
    bug: "Inseto",
    rock: "Pedra",
    ghost: "Fantasma",
    dragon: "Dragão",
    dark: "Sombrio",
    steel: "Aço",
    fairy: "Fada"
  };
  return tipos[tipo] || tipo;
}

// TRADUZIR NOMES DOS ATRIBUTOS
function traduzirAtributo(atributo) {
  const nomes = {
    hp: "HP",
    attack: "ATAQUE",
    defense: "DEFESA",
    "special-attack": "ATQ. ESP.",
    "special-defense": "DEF. ESP.",
    speed: "VELOCIDADE"
  };
  return nomes[atributo] || atributo;
}

// CLASSIFICAR OS ATRIBUTOS
function classificarAtributo(valor) {
  if (valor >= 100) {
    return "ALTO";
  } else if (valor >= 60) {
    return "MÉDIO";
  } else {
    return "BAIXO";
  }
}

// ESCOLHER VOZ EM INGLÊS
function escolherVoz() {
  const vozes = speechSynthesis.getVoices();
  const vozesPreferidas = ["Guy", "Andrew", "Davis", "Christopher", "Mark"];
  for (const nome of vozesPreferidas) {
    const voz = vozes.find(function(item) {
      return item.lang === "en-US" && item.name.includes(nome);
    });
    if (voz) {
      return voz;
    }
  }
  return vozes.find(function(item) {
    return item.lang === "en-US";
  }) || null;
}

// SOM ELETRÔNICO DA POKÉDEX
async function tocarSomPokedex() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;
  const audio = new AudioContext();
  if (audio.state === "suspended") {
    await audio.resume();
  }
  const frequencias = [650, 950, 1250];
  for (let i = 0; i < frequencias.length; i++) {
    const oscilador = audio.createOscillator();
    const volume = audio.createGain();
    oscilador.type = "square";
    oscilador.frequency.value = frequencias[i];
    volume.gain.setValueAtTime(0.0001, audio.currentTime);
    volume.gain.exponentialRampToValueAtTime(0.08, audio.currentTime + 0.03);
    volume.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.16);
    oscilador.connect(volume);
    volume.connect(audio.destination);
    oscilador.start(audio.currentTime + i * 0.13);
    oscilador.stop(audio.currentTime + i * 0.13 + 0.18);
  }
  await new Promise(resolve => setTimeout(resolve, 550));
  await audio.close();
}

// NARRAÇÃO DA POKÉDEX EM INGLÊS
async function falarPokemon(dados) {
  const meuIdentificador = identificadorFala;
  try {
    const resposta = await fetch(dados.species.url);
    if (!resposta.ok) return;
    const especie = await resposta.json();
    if (meuIdentificador !== identificadorFala) return;
    const categoria = especie.genera.find(function(item) {
      return item.language.name === "en";
    });
    const descricao = especie.flavor_text_entries.find(function(item) {
      return item.language.name === "en";
    });
    const nomeCategoria = categoria ? categoria.genus : "Pokémon";
    const textoDescricao = descricao
      ? descricao.flavor_text.replace(/[\n\f]/g, " ")
      : "No description available.";
    const primeiraFala = new SpeechSynthesisUtterance(dados.name);
    const segundaFala = new SpeechSynthesisUtterance(nomeCategoria + ". " + textoDescricao);
    const voz = escolherVoz();
    if (voz) {
      primeiraFala.voice = voz;
      segundaFala.voice = voz;
    }
    primeiraFala.lang = "en-US";
    segundaFala.lang = "en-US";
    primeiraFala.rate = 0.9;
    segundaFala.rate = 0.95;
    primeiraFala.pitch = 0.95;
    segundaFala.pitch = 0.95;
    primeiraFala.onend = function() {
      if (meuIdentificador === identificadorFala) {
        speechSynthesis.speak(segundaFala);
      }
    };
    if (meuIdentificador === identificadorFala) {
      await tocarSomPokedex();
      if (meuIdentificador === identificadorFala) {
        speechSynthesis.speak(primeiraFala);
      }
    }
  } catch (erro) {
    console.log("Não foi possível carregar a narração:", erro);
  }
}

// ANIMAÇÃO DE ESCANEAMENTO
function iniciarEscaneamento() {
  pokemonList.classList.remove("scanning");
  void pokemonList.offsetWidth;
  pokemonList.classList.add("scanning");
  setTimeout(function() {
    pokemonList.classList.remove("scanning");
  }, 1600);
}

// MOSTRAR OS DADOS DO POKÉMON
function mostrarPokemon(dados, descricao) {
  const sprite =
    dados.sprites.versions?.["generation-v"]?.["black-white"]?.animated?.front_default ||
    dados.sprites.other?.["official-artwork"]?.front_default ||
    dados.sprites.front_default;
  const tipos = dados.types.map(function(item) {
    return `<span class="type-badge">${traduzirTipo(item.type.name)}</span>`;
  }).join("");
  const atributos = dados.stats.map(function(item) {
    const nome = traduzirAtributo(item.stat.name);
    const valor = item.base_stat;
    const porcentagem = Math.min((valor / 150) * 100, 100);
    return `
      <div class="stat-row">
        <span>${nome}</span>
        <div class="stat-bar">
          <div class="stat-fill" style="width: ${porcentagem}%"></div>
        </div>
        <span>${valor}</span>
      </div>
    `;
  }).join("");
  const altura = (dados.height / 10).toFixed(1);
  const peso = (dados.weight / 10).toFixed(1);
  pokemonList.innerHTML = `
    <article class="pokemon-card reveal">
      <div class="pokemon-heading">
        <h2>${dados.name}</h2>
        <span class="pokemon-number">Nº ${String(dados.id).padStart(3, "0")}</span>
      </div>
      <div class="pokemon-image-area">
        <img src="${sprite}" alt="${dados.name}" onerror="this.onerror=null;this.src='${dados.sprites.front_default || ""}'">
      </div>
      <div class="pokemon-types">${tipos}</div>
      <p class="pokemon-description">${descricao}</p>
      <div class="pokemon-measures">
        <span>ALTURA: ${altura} m</span>
        <span>PESO: ${peso} kg</span>
      </div>
      <h3 class="stats-title">ATRIBUTOS DE BATALHA</h3>
      <div class="stats-list">${atributos}</div>
    </article>
  `;
}

// BUSCAR POKÉMON NA API
async function buscarPokemon(nome) {
  const nomePokemon = nome.trim().toLowerCase();
  if (!nomePokemon) {
    voiceStatus.textContent = "DIGITE O NOME DE UM POKÉMON.";
    return;
  }
  identificadorFala++;
  const meuIdentificador = identificadorFala;
  speechSynthesis.cancel();
  pokemonList.innerHTML = `
    <div class="welcome-screen">
      <div class="welcome-icon">P</div>
      <h2>ESCANEANDO...</h2>
      <p>IDENTIFICANDO POKÉMON</p>
      <div class="loading-dots">
        <span></span><span></span><span></span>
      </div>
    </div>
  `;
  iniciarEscaneamento();
  voiceStatus.textContent = "CONSULTANDO BANCO DE DADOS...";
  try {
    const resposta = await fetch(
      `https://pokeapi.co/api/v2/pokemon/${encodeURIComponent(nomePokemon)}`
    );
    if (!resposta.ok) {
      throw new Error("Pokémon não encontrado");
    }
    const dados = await resposta.json();
    if (meuIdentificador !== identificadorFala) return;
    let textoDescricao = "Description unavailable.";
    try {
      const respostaEspecie = await fetch(dados.species.url);
      if (respostaEspecie.ok) {
        const especie = await respostaEspecie.json();
        const entrada = especie.flavor_text_entries.find(function(item) {
          return item.language.name === "en";
        });
        if (entrada) {
          textoDescricao = entrada.flavor_text.replace(/[\n\f]/g, " ");
        }
      }
    } catch (erro) {
      console.log("Descrição indisponível:", erro);
    }
    if (meuIdentificador !== identificadorFala) return;
    mostrarPokemon(dados, textoDescricao);
    iniciarEscaneamento();
    voiceStatus.textContent = "POKÉMON IDENTIFICADO COM SUCESSO!";
    falarPokemon(dados);
  } catch (erro) {
    if (meuIdentificador !== identificadorFala) return;
    pokemonList.innerHTML = `
      <div class="welcome-screen">
        <div class="welcome-icon">?</div>
        <h2>POKÉMON NÃO ENCONTRADO</h2>
        <p>VERIFIQUE O NOME E TENTE NOVAMENTE.</p>
      </div>
    `;
    voiceStatus.textContent = "FALHA NA IDENTIFICAÇÃO.";
    console.error(erro);
  }
}

// BUSCA POR VOZ
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let reconhecimento = null;
if (SpeechRecognition) {
  reconhecimento = new SpeechRecognition();
  reconhecimento.lang = "pt-BR";
  reconhecimento.continuous = false;
  reconhecimento.interimResults = false;
  reconhecimento.onstart = function() {
    voiceButton.classList.add("listening");
    voiceStatus.textContent = "ESTOU OUVINDO...";
  };
  reconhecimento.onresult = function(event) {
    const nome = event.results[0][0].transcript;
    pokemonSearch.value = nome;
    voiceStatus.textContent = "VOZ IDENTIFICADA: " + nome.toUpperCase();
    buscarPokemon(nome);
  };
  reconhecimento.onerror = function(event) {
    voiceStatus.textContent = "ERRO NO MICROFONE: " + event.error;
  };
  reconhecimento.onend = function() {
    voiceButton.classList.remove("listening");
  };
  voiceButton.addEventListener("click", function() {
    try {
      reconhecimento.start();
    } catch (erro) {
      voiceStatus.textContent = "O MICROFONE JÁ ESTÁ ATIVO.";
    }
  });
} else {
  voiceButton.disabled = true;
  voiceStatus.textContent = "BUSCA POR VOZ NÃO SUPORTADA NESTE NAVEGADOR.";
}

// ATUALIZAR VOZES DO NAVEGADOR
if ("speechSynthesis" in window) {
  speechSynthesis.onvoiceschanged = function() {
    escolherVoz();
  };
}

// ABRIR CÂMERA
openCameraButton.addEventListener("click", async function() {
  try {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error("Câmera não disponível neste endereço.");
    }
    cameraStatus.textContent = "SOLICITANDO ACESSO À CÂMERA...";
    cameraStream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: { ideal: "environment" },
        width: { ideal: 1280 },
        height: { ideal: 720 }
      },
      audio: false
    });
    cameraVideo.srcObject = cameraStream;
    await cameraVideo.play();
    cameraArea.hidden = false;
    cameraPanel.classList.add("scanner-active");
    cameraStatus.textContent = "CÂMERA ATIVA. POSICIONE A CARTA NO QUADRO.";
    openCameraButton.disabled = true;
  } catch (erro) {
    cameraStatus.textContent = "NÃO FOI POSSÍVEL ABRIR A CÂMERA.";
    console.error("Erro na câmera:", erro);
  }
});

// FECHAR CÂMERA
function fecharCamera() {
  if (cameraStream) {
    cameraStream.getTracks().forEach(function(track) {
      track.stop();
    });
    cameraStream = null;
  }
  cameraVideo.srcObject = null;
  cameraArea.hidden = true;
  cameraPanel.classList.remove("scanner-active");
  openCameraButton.disabled = false;
  cameraStatus.textContent = "SCANNER AGUARDANDO...";
}
closeCameraButton.addEventListener("click", fecharCamera);

// CARREGAR NOMES DOS POKÉMON
async function carregarNomesPokemon() {
  if (listaNomesPokemon) return listaNomesPokemon;
  const resposta = await fetch("https://pokeapi.co/api/v2/pokemon?limit=2000");
  if (!resposta.ok) {
    throw new Error("Não foi possível carregar os Pokémon.");
  }
  const dados = await resposta.json();
  listaNomesPokemon = dados.results.map(function(pokemon) {
    return pokemon.name;
  });
  return listaNomesPokemon;
}

// NORMALIZAR TEXTO
function normalizarTexto(texto) {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// IDENTIFICAR POKÉMON NO TEXTO LIDO
function identificarPokemonNoTexto(texto, nomes) {
  const textoLimpo = normalizarTexto(texto);
  const encontrados = nomes
    .map(function(nome) {
      return {
        nome: nome,
        nomeLimpo: normalizarTexto(nome)
      };
    })
    .filter(function(pokemon) {
      const expressao = new RegExp(
        "(^|\\s)" + pokemon.nomeLimpo.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?=\\s|$)",
        "i"
      );
      return expressao.test(textoLimpo);
    })
    .sort(function(a, b) {
      return b.nomeLimpo.length - a.nomeLimpo.length;
    });
  return encontrados.length ? encontrados[0].nome : null;
}

// CAPTURAR E ANALISAR A CARTA
captureButton.addEventListener("click", async function() {
  if (cameraOcupada) return;
  if (!cameraStream || !cameraVideo.videoWidth) {
    cameraStatus.textContent = "AGUARDE A CÂMERA INICIAR.";
    return;
  }
  if (!window.Tesseract) {
    cameraStatus.textContent = "SISTEMA DE LEITURA NÃO CARREGADO.";
    return;
  }
  cameraOcupada = true;
  captureButton.disabled = true;
  captureButton.textContent = "ANALISANDO...";
  cameraStatus.textContent = "LENDO O TEXTO DA CARTA...";
  try {
    const largura = cameraVideo.videoWidth;
    const altura = cameraVideo.videoHeight;
    cameraCanvas.width = largura;
    cameraCanvas.height = altura;
    const contexto = cameraCanvas.getContext("2d");
    contexto.drawImage(cameraVideo, 0, 0, largura, altura);
    const resultado = await Tesseract.recognize(cameraCanvas, "eng");
    const textoLido = resultado.data.text;
    console.log("Texto reconhecido na carta:", textoLido);
    cameraStatus.textContent = "CONSULTANDO BANCO DE DADOS...";
    const nomes = await carregarNomesPokemon();
    const nomeEncontrado = identificarPokemonNoTexto(textoLido, nomes);
    if (!nomeEncontrado) {
      cameraStatus.textContent = "NÃO IDENTIFIQUEI O NOME. TENTE OUTRA POSIÇÃO.";
      return;
    }
    cameraStatus.textContent = "POKÉMON IDENTIFICADO: " + nomeEncontrado.toUpperCase();
    pokemonSearch.value = nomeEncontrado;
    fecharCamera();
    buscarPokemon(nomeEncontrado);
  } catch (erro) {
    console.error("Erro ao analisar carta:", erro);
    cameraStatus.textContent = "ERRO NA LEITURA. TENTE NOVAMENTE.";
  } finally {
    cameraOcupada = false;
    captureButton.disabled = false;
    captureButton.textContent = "ESCANEAR CARTA";
  }
});

// ENCERRAR A CÂMERA SE A PÁGINA FOR FECHADA
window.addEventListener("pagehide", fecharCamera);