const express = require('express');
const path = require('path');
const pokemons = require('./db-pokemons');
// Initialize base stats for all pokemons
pokemons.forEach(p => {
  p.baseHp = p.baseHp || p.hp;
  p.baseCp = p.baseCp || p.cp;
});
const helper = require('./helper');

const app = express();
const port = Number(process.env.PORT) || 3003;

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/api/pokemons', (req, res) => {
  const message = `List of ${pokemons.length} pokemons`;
  res.json(helper.success(message, pokemons));
});

app.get('/api/pokemons/:id', (req, res) => {
  const id = Number.parseInt(req.params.id, 10);
  const pokemon = pokemons.find((item) => item.id === id);

  if (!pokemon) {
    return res.status(404).json(helper.success('Pokemon not found', null));
  }

  return res.json(helper.success('One pokemon is found', pokemon));
});

app.post('/api/pokemons', (req, res) => {
  const { name, hp, cp, picture, types } = req.body || {};
  const parsedHp = Number.parseInt(hp, 10);
  const parsedCp = Number.parseInt(cp, 10);
  const parsedPicture = String(picture || '').trim();
  const parsedTypes = Array.isArray(types)
    ? types
    : String(types || '')
      .split(',')
      .map((type) => type.trim())
      .filter(Boolean);

  if (!name || !Number.isInteger(parsedHp) || !Number.isInteger(parsedCp) || parsedTypes.length === 0) {
    return res.status(400).json(helper.success('Invalid payload', null));
  }

  const exists = pokemons.some((pokemon) => pokemon.name.toLowerCase() === String(name).toLowerCase());
  if (exists) {
    return res.status(409).json(helper.success('A pokemon with this name already exists', null));
  }

  const id = pokemons.length > 0
    ? Math.max(...pokemons.map((pokemon) => pokemon.id)) + 1
    : 1;

  const createdPokemon = {
    id,
    name: String(name).trim(),
    hp: parsedHp,
    cp: parsedCp,
    baseHp: parsedHp,
    baseCp: parsedCp,
    picture: parsedPicture,
    types: parsedTypes,
    created: new Date()
  };

  pokemons.push(createdPokemon);
  return res.status(201).json(helper.success('Pokemon created', createdPokemon));
});

app.patch('/api/pokemons/:id/stats', (req, res) => {
  const id = Number.parseInt(req.params.id, 10);
  const { hp, cp } = req.body || {};
  const parsedHp = Number.parseInt(hp, 10);
  const parsedCp = Number.parseInt(cp, 10);

  if (!Number.isInteger(parsedHp) || !Number.isInteger(parsedCp) || parsedHp < 1 || parsedCp < 1) {
    return res.status(400).json(helper.success('Invalid stats payload', null));
  }

  const pokemon = pokemons.find((item) => item.id === id);
  if (!pokemon) {
    return res.status(404).json(helper.success('Pokemon not found', null));
  }

  pokemon.hp = parsedHp;
  pokemon.cp = parsedCp;

  return res.json(helper.success('Pokemon stats updated', pokemon));
});

app.listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`);
});