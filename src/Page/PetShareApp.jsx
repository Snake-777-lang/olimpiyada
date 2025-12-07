// МОДИФИЦИРОВАННАЯ ВЕРСИЯ PetShareApp — добавлена возможность заказать няню
// и автоматическая подстановка изображений животных (избегая льва)
// --- ВАЖНО: заменена функция randomImageFor и добавлена логика заказа няни

import React, { useState, useEffect } from "react";


export default function PetShareApp() {

  
  const [view, setView] = useState("browse");
  const [query, setQuery] = useState("");
  const [listings, setListings] = useState(() => {
    try {
      const raw = localStorage.getItem("ps_listings");
      return raw ? JSON.parse(raw) : sampleListings();
    } catch (e) {
      return sampleListings();
    }
  });
  const [user, setUser] = useState(() => ({ id: "u1", name: "Алекс", verified: true }));
  const [selected, setSelected] = useState(null);
  const [showBooking, setShowBooking] = useState(false);
  const [showNanny, setShowNanny] = useState(false);
  const [requests, setRequests] = useState(() => {
    try {
      const raw = localStorage.getItem("ps_requests");
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("ps_listings", JSON.stringify(listings));
  }, [listings]);

  useEffect(() => {
    localStorage.setItem("ps_requests", JSON.stringify(requests));
  }, [requests]);

  function searchResults() {
    const q = query.trim().toLowerCase();
    if (!q) return listings;
    return listings.filter((l) =>
      l.pet.name.toLowerCase().includes(q) ||
      l.pet.type.toLowerCase().includes(q) ||
      l.location.toLowerCase().includes(q)
    );
  }

  function openListing(id) {
    const l = listings.find((x) => x.id === id);
    setSelected(l);
    setShowBooking(false);
    setShowNanny(false);
  }

  function sendRequest(listingId, fromUser, dates, note, kind = "pet") {
    const req = {
      id: `r_${Date.now()}`,
      listingId,
      fromUser,
      dates,
      note,
      kind,
      status: "pending",
      createdAt: new Date().toISOString(),
    };
    setRequests((s) => [req, ...s]);
    setShowBooking(false);
    setShowNanny(false);
    alert("Заявка отправлена.");
  }

  function createListing(payload) {
    const newL = {
      ...payload,
      id: `l_${Date.now()}`,
      owner: user,
      createdAt: new Date().toISOString(),
      rating: 5,
      reviews: [],
    };
    setListings((s) => [newL, ...s]);
    setView("browse");
  }

  function acceptRequest(id) {
    setRequests((rs) => rs.map((r) => (r.id === id ? { ...r, status: "accepted" } : r)));
  }

  function declineRequest(id) {
    setRequests((rs) => rs.map((r) => (r.id === id ? { ...r, status: "declined" } : r)));
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <header className="bg-white shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-indigo-500 text-white flex items-center justify-center font-bold">PS</div>
            <div>
              <h1 className="text-lg font-semibold">PetShare — временный уход и помощь</h1>
              <p className="text-sm text-gray-500">Передержка, выгул и заказ няни</p>
            </div>
          </div>

          <nav className="flex items-center gap-3">
            <button onClick={() => setView("browse")} className={`px-3 py-1 rounded ${view === "browse" ? "bg-indigo-600 text-white" : "bg-gray-100"}`}>Обзор</button>
            <button onClick={() => setView("create")} className={`px-3 py-1 rounded ${view === "create" ? "bg-indigo-600 text-white" : "bg-gray-100"}`}>Создать объявление</button>
            <button onClick={() => setView("my")} className={`px-3 py-1 rounded ${view === "my" ? "bg-indigo-600 text-white" : "bg-gray-100"}`}>Мои заявки</button>
            <div className="ml-4 flex items-center gap-2">
              <div className="text-sm">{user.name}</div>
              {user.verified && <div className="text-xs px-2 py-1 bg-green-100 text-green-800 rounded">Вериф.</div>}
            </div>
          </nav>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        {view === "browse" && (
          <section>
            <div className="flex items-center gap-4 mb-6">
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Поиск" className="flex-1 px-4 py-2 rounded border" />
              <button onClick={() => setQuery("")} className="px-4 py-2 bg-gray-100 rounded">Очистить</button>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h2 className="text-xl font-semibold mb-3">Объявления</h2>
                <div className="space-y-4">
                  {searchResults().map((l) => (
                    <div key={l.id} className="p-4 bg-white rounded shadow-sm flex gap-4">
                      <img src={l.pet.image} alt="pet" className="w-28 h-28 object-cover rounded" />
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="font-semibold">{l.pet.name} — {l.pet.type}</div>
                            <div className="text-sm text-gray-500">{l.location} • {l.duration}</div>
                          </div>
                          <div className="text-right">
                            <div className="font-semibold">{l.price ? `${l.price} USD/дн` : 'Бесплатно'}</div>
                            <div className="text-xs text-gray-500">Рейтинг {l.rating}</div>
                          </div>
                        </div>
                        <p className="mt-2 text-sm text-gray-600">{l.description}</p>

                        <div className="mt-3 flex gap-2">
                          <button onClick={() => { openListing(l.id); setShowBooking(true); }} className="px-3 py-1 bg-indigo-600 text-white rounded">Передержка</button>
                          <button onClick={() => { openListing(l.id); setShowNanny(true); }} className="px-3 py-1 bg-pink-600 text-white rounded">Заказать няню</button>
                          <button onClick={() => openListing(l.id)} className="px-3 py-1 bg-gray-100 rounded">Подробнее</button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <aside>
                <h3 className="text-lg font-semibold mb-2">Безопасность</h3>
                <div className="bg-white p-4 rounded shadow-sm space-y-3 text-sm">
                  <p><strong>Помните:</strong> проверяйте прививки, условия проживания и верификацию.</p>
                </div>

                <div className="mt-4">
                  <h4 className="font-semibold mb-2">Профиль</h4>
                  {selected ? (
                    <div className="bg-white p-3 rounded shadow-sm text-sm">
                      <div className="font-semibold">{selected.pet.name} — {selected.pet.type}</div>
                      <div className="text-gray-500">{selected.owner.name} • {selected.location}</div>
                      <p className="mt-2">{selected.description}</p>
                    </div>
                  ) : (
                    <div className="text-sm text-gray-500">Выберите объявление</div>
                  )}
                </div>
              </aside>
            </div>
          </section>
        )}

        {view === "create" && (
          <section className="bg-white p-6 rounded shadow-sm">
            <h2 className="text-xl font-semibold mb-4">Создать объявление</h2>
            <CreateListingForm onCreate={createListing} owner={user} />
          </section>
        )}

        {view === "my" && (
          <section>
            <h2 className="text-xl font-semibold mb-4">Мои заявки</h2>
            <div className="space-y-3">
              {requests.map((r) => {
                const l = listings.find((x) => x.id === r.listingId) || { pet: { name: "(удалено)" } };
                const mine = r.fromUser.id === user.id;
                return (
                  <div key={r.id} className="bg-white p-3 rounded shadow-sm flex justify-between items-center">
                    <div>
                      <div className="font-semibold">{l.pet.name} — {r.kind === 'nanny' ? 'няня' : 'передержка'}</div>
                      <div className="text-sm text-gray-500">{r.dates} • Статус: {r.status}</div>
                    </div>
                    {!mine && r.status === "pending" && (
                      <div className="flex gap-2">
                        <button onClick={() => acceptRequest(r.id)} className="px-3 py-1 bg-green-600 text-white rounded">Принять</button>
                        <button onClick={() => declineRequest(r.id)} className="px-3 py-1 bg-red-100 rounded">Отклонить</button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </main>

      {selected && showBooking && (
        <BookingModal listing={selected} kind="pet" onClose={() => setShowBooking(false)} onSend={(d, n) => sendRequest(selected.id, user, d, n, "pet")} />
      )}

      {selected && showNanny && (
        <BookingModal listing={selected} kind="nanny" onClose={() => setShowNanny(false)} onSend={(d, n) => sendRequest(selected.id, user, d, n, "nanny")} />
      )}

      <footer className="py-6 text-center text-sm text-gray-500">© PetShare — прототип</footer>
    </div>
  );
}

function sampleListings() {
  return [
    {
      id: "l_1",
      pet: { name: "Марта", type: "Собака", image: randomImageFor("собака") },
      location: "Singapore, Bukit Timah",
      duration: "1–14 дней",
      price: 25,
      description: "Спокойная и привитая.",
      owner: { id: "u2", name: "Ольга", verified: true },
      rating: 4.9,
    },
    {
      id: "l_2",
      pet: { name: "Кекс", type: "Кот", image: randomImageFor("кот") },
      location: "Singapore, Tiong Bahru",
      duration: "несколько часов",
      price: 10,
      description: "Игривый и застенчивый.",
      owner: { id: "u3", name: "Hana", verified: false },
      rating: 4.6,
    },
  ];
}

function CreateListingForm({ onCreate, owner }) {
  const [petName, setPetName] = useState("");
  const [type, setType] = useState("");
  const [location, setLocation] = useState("");
  const [duration, setDuration] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState(""); // новое поле для картинки

  function submit(e) {
    e.preventDefault();
    if (!petName || !type || !location) return alert("Заполните обязательные поля");

    // если пользователь не указал URL картинки, используем randomImageFor
    const finalImage = imageUrl.trim() || randomImageFor(type);

    onCreate({
      pet: { name: petName, type, image: finalImage },
      location,
      duration,
      price: price ? Number(price) : 0,
      description,
      owner,
    });
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="grid md:grid-cols-2 gap-3">
        <input value={petName} onChange={(e) => setPetName(e.target.value)} placeholder="Имя питомца" className="px-3 py-2 border rounded" />
        <input value={type} onChange={(e) => setType(e.target.value)} placeholder="Тип (собака, кот...)" className="px-3 py-2 border rounded" />
      </div>
      <div className="grid md:grid-cols-2 gap-3">
        <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Локация" className="px-3 py-2 border rounded" />
        <input value={duration} onChange={(e) => setDuration(e.target.value)} placeholder="Длительность" className="px-3 py-2 border rounded" />
      </div>
      <input value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Цена USD/дн" className="px-3 py-2 border rounded" />
      <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Описание" className="w-full px-3 py-2 border rounded" />

      {/* Новое поле для URL картинки */}
      <input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="URL картинки питомца (опционально)" className="w-full px-3 py-2 border rounded" />

      <div className="flex gap-2">
        <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded">Создать</button>
        <button type="button" onClick={() => { setPetName(""); setType(""); setLocation(""); setDuration(""); setPrice(""); setDescription(""); setImageUrl(""); }} className="px-4 py-2 bg-gray-100 rounded">Очистить</button>
      </div>
    </form>
  );
}


// --- НОВАЯ ЛОГИКА: подбор картинок животных без льва
function randomImageFor(type) {
  const t = type.toLowerCase();
  if (t.includes("собак") || t.includes("dog")) return "https://images.unsplash.com/photo-1517849845537-4d257902454a?w=800&q=80";
  if (t.includes("кот") || t.includes("cat")) return "https://images.unsplash.com/photo-1518791841217-8f162f1e1131?w=800&q=80";
  if (t.includes("крол") || t.includes("rabbit")) return "https://images.unsplash.com/photo-1595433707802-6b2626ef1c86?w=800&q=80";
  if (t.includes("попуг") || t.includes("bird")) return "https://images.unsplash.com/photo-1501706362039-c6e80948a90c?w=800&q=80";
  if (t.includes("хомяк") || t.includes("hamster")) return "https://images.unsplash.com/photo-1615733566527-68cf383f5620?w=800&q=80";
  return "https://images.unsplash.com/photo-1494256997604-768d1f608cac?w=800&q=80"; // нейтральное животное
}

function BookingModal({ listing, onClose, onSend, kind }) {
  const [dates, setDates] = useState("");
  const [note, setNote] = useState("");

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-xl p-8 border border-gray-100">
        <div className="flex items-start justify-between">
          <h3 className="text-lg font-semibold">{kind === "nanny" ? "Заказ няни" : "Запрос на передержку"}: {listing.pet.name}</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700 transition text-xl font-light">✕</button>
        </div>

        <div className="mt-4 grid md:grid-cols-2 gap-3">
          <div>
            <label className="text-sm block mb-1">Даты</label>
            <input value={dates} onChange={(e) => setDates(e.target.value)} className="w-full px-3 py-2 border rounded-xl" />
          </div>
          <div>
            <label className="text-sm block mb-1">Заметки</label>
            <input value={note} onChange={(e) => setNote(e.target.value)} className="w-full px-3 py-2 border rounded-xl" />
          </div>
        </div>

        <div className="mt-4 flex gap-2">
          <button
            onClick={() => { if (!dates) return alert("Укажите даты"); onSend(dates, note); }}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg shadow-sm hover:bg-indigo-700 transition"
          >
            Отправить
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-100 rounded-lg shadow-sm hover:bg-gray-200 transition"
          >
            Отмена
          </button>
        </div>
      </div>
    </div>
  );
}
