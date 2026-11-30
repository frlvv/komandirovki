    (function () {
      'use strict';

      const icon = (name, size = 16) =>
        `<img class="ui-icon" src="./assets/${name}.svg" width="${size}" height="${size}" alt="" aria-hidden="true">`;
      const ICON = {
        plane: icon('flight',24), airborne: icon('airborne'), chevron: icon('chevron'),
        check: icon('tick'), lock: icon('lock',18), dot: icon('notice',18)
      };

      const ORIGIN_CITIES = ['Москва', 'Санкт-Петербург', 'Казань', 'Екатеринбург'];

      const OFFICE_CITIES = [
        { name: 'Казань', locative: 'Казани', genitive: 'Казани', office: true },
        { name: 'Санкт-Петербург', locative: 'Санкт-Петербурге', genitive: 'Санкт-Петербурга', office: true },
        { name: 'Екатеринбург', locative: 'Екатеринбурге', genitive: 'Екатеринбурга', office: true },
        { name: 'Новосибирск', locative: 'Новосибирске', genitive: 'Новосибирска', office: true }
      ];

      const OTHER_CITIES = [
        { name: 'Сочи', locative: 'Сочи', genitive: 'Сочи', office: false },
        { name: 'Нижний Новгород', locative: 'Нижнем Новгороде', genitive: 'Нижнего Новгорода', office: false },
        { name: 'Самара', locative: 'Самаре', genitive: 'Самары', office: false }
      ];

      const ALL_DEST_CITIES = [...OFFICE_CITIES, ...OTHER_CITIES];

      const PROJECTS = [
        { name: 'Мобильный банк', manager: 'Антон С.', initials: 'АС' },
        { name: 'Дизайн-система', manager: 'Анна Соколова', initials: 'АС' },
        { name: 'Инфраструктура', manager: 'Дмитрий Волков', initials: 'ДВ' },
        { name: 'Бизнес-кабинет', manager: 'Елена Морозова', initials: 'ЕМ' }
      ];

      const GOAL_CHIPS = [
        'Встреча с командой',
        'Конференция',
        'Работа в офисе',
        'Партнёры', 'Обучение'
      ];

      const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
      const HERO_PHRASES = ['в командировку', 'на встречу', 'на конференцию', 'на обучение'];
      const heroStart = performance.now();
      let stopHero = () => {};
      const morphLibrary = import('./assets/vendor/torph.mjs').catch(() => null);

      const MEETING_OPTIONS = [
        { id: 'any', label: 'Не важно', short: 'Не важно', minutes: null },
        { id: '10:00', label: 'К 10:00', short: '10:00', minutes: 10 * 60 },
        { id: '11:00', label: 'К 11:00', short: '11:00', minutes: 11 * 60 },
        { id: '14:00', label: 'К 14:00', short: '14:00', minutes: 14 * 60 }
      ];

      const TAXI_MINUTES = 40;
      const AIRPORT_MINUTES = 85;
      const WORK_START = 9 * 60;
      const WORK_END = 18 * 60;
      const FLIGHT_LIMIT = 22000;
      const HOTEL_NIGHT_LIMIT = 5000;
      const DIRECT_EXCHANGE_PERCENT = 10;

      const minutes = value => Number(value.slice(0, 2)) * 60 + Number(value.slice(3));
      function flights(direction, source) {
        return source.map(([depart, arrive, airline, price, number], index) => {
          const depMin = minutes(depart);
          const arrMin = minutes(arrive) + (arrive < depart ? 1440 : 0);
          const duration = arrMin - depMin;
          return { id: direction + '-' + (number ? number.replace(' ', '-') : index + 1), depart, arrive, depMin, arrMin, airline, price, number,
            duration: `${Math.floor(duration / 60)} ч ${duration % 60} мин`, bag: 'Без багажа' };
        });
      }
      const LEGACY_OUTBOUND_FLIGHTS = flights('out', [
        ['07:05', '08:45', 'Победа', 5890], ['07:30', '09:10', 'Победа', 5961],
        ['08:50', '10:30', 'Аэрофлот', 9483], ['10:40', '12:20', 'Аэрофлот', 9483],
        ['13:10', '14:45', 'Аэрофлот', 9483], ['17:20', '19:00', 'Аэрофлот', 15360]
      ]);
      const LEGACY_RETURN_FLIGHTS = flights('ret', [
        ['16:10', '17:45', 'Победа', 6240], ['18:50', '20:25', 'Аэрофлот', 9080],
        ['19:40', '21:15', 'Аэрофлот', 9200], ['21:10', '22:45', 'ЮТэйр', 8400]
      ]);
      // One schedule snapshot for every date in the prototype. Fares are demo fixtures.
      const OUTBOUND_FLIGHTS = flights('out', [
        ['07:05', '08:45', 'Победа', 5890, 'DP 6843'],
        ['07:30', '09:10', 'Победа', 5961, 'DP 6841'],
        ['08:50', '10:30', 'Аэрофлот', 9483, 'SU 1276'],
        ['10:40', '12:20', 'Аэрофлот', 9483, 'SU 1190'],
        ['13:10', '14:45', 'Аэрофлот', 9483, 'SU 1196'],
        ['18:05', '19:45', 'Аэрофлот', 15360, 'SU 1194'],
        ['21:05', '22:50', 'Nordwind', 6890, 'N4 59'],
        ['21:55', '23:40', 'Аэрофлот', 22900, 'SU 1278'],
      ]);
      const RETURN_FLIGHTS = flights('ret', [
        ['06:50', '08:45', 'Аэрофлот', 12400, 'SU 1279'],
        ['11:20', '13:00', 'Nordwind', 6270, 'N4 60'],
        ['13:20', '15:05', 'Аэрофлот', 10350, 'SU 1191'],
        ['15:35', '17:20', 'Аэрофлот', 9080, 'SU 1197'],
        ['17:20', '19:10', 'Победа', 6240, 'DP 6844'],
        ['20:35', '22:30', 'Аэрофлот', 18200, 'SU 1195'],
        ['21:25', '23:15', 'Победа', 6900, 'DP 6842'],
        ['21:35', '23:25', 'Аэрофлот', 16740, 'SU 1193'],
      ]);
      const OUTBOUND_FLIGHT_BY_ID = new Map([...LEGACY_OUTBOUND_FLIGHTS, ...OUTBOUND_FLIGHTS].map(flight => [flight.id, flight]));
      const RETURN_FLIGHT_BY_ID = new Map([...LEGACY_RETURN_FLIGHTS, ...RETURN_FLIGHTS].map(flight => [flight.id, flight]));
      const KAZAN_OFFICE = { coordinates: [55.778872, 49.129573], address: 'Спартаковская ул., 6, этаж 6' };
      const KAZAN_HOTELS = [
        { id: 'office', name: 'Отель IT-hotel ГАУ ИТ-парк', night: 3562.5, rating: '8,2',
          commuteShort: '≈5 мин пешком', commuteFull: '≈5 мин до офиса', leaveOffset: 10,
          breakfast: true, freeCancel: true, photo: 'hotel-it-park.webp',
          address: 'Петербургская ул., 52', coordinates: [55.780214, 49.133444], checkIn: '15:00', checkOut: '12:00', luggage: true },
        { id: 'alt', name: 'Студия 3 Тат Хаус', night: 1473.5, rating: '7,9',
          commuteShort: '≈3 мин пешком', commuteFull: '≈3 мин до офиса', leaveOffset: 8,
          breakfast: false, freeCancel: true, photo: 'hotel-tat-house.webp',
          address: 'Спартаковская ул., 35', coordinates: [55.779752, 49.130740], checkIn: '14:00', checkOut: '12:00' },
        { id: 'bilyar', name: 'Биляр Палас', night: 5840, rating: '8,7',
          commuteShort: '≈11 мин пешком', commuteFull: '≈11 мин до офиса', leaveOffset: 16,
          breakfast: true, photo: 'hotel-bilyar.webp', address: 'Ул. Островского, 61',
          coordinates: [55.784083, 49.124886], checkIn: '15:00', checkOut: '12:00', luggage: true },
        { id: 'grand-kazan', name: 'Grand Hotel Kazan', night: 6900,
          commuteShort: '≈14 мин пешком', commuteFull: '≈14 мин до офиса', leaveOffset: 19,
          photo: 'hotel-grand-kazan.webp', address: 'Петербургская ул., 1',
          coordinates: [55.785962, 49.125194], checkIn: '14:00', checkOut: '12:00', luggage: true },
        { id: 'davydov', name: 'Давыдов', night: 4380,
          commuteShort: '≈15 мин пешком', commuteFull: '≈15 мин до офиса', leaveOffset: 20,
          breakfast: true, photo: 'hotel-davydov.webp', address: 'Ул. Нурсултана Назарбаева, 35а',
          coordinates: [55.772815, 49.139025], checkIn: '14:00', checkOut: '12:00' },
        { id: 'suleiman', name: 'Сулейман Палас', night: 4990,
          commuteShort: '≈10 мин пешком', commuteFull: '≈10 мин до офиса', leaveOffset: 15,
          photo: 'hotel-suleiman.webp', address: 'Петербургская ул., 55',
          coordinates: [55.781276, 49.134190], checkIn: '14:00', checkOut: '12:00' },
        { id: 'usadba', name: 'Татарская усадьба', night: 4390,
          commuteMode: 'transport', commuteShort: '≈20 мин на транспорте', commuteFull: '≈20 мин до офиса', leaveOffset: 25,
          photo: 'hotel-usadba.webp', address: 'Ул. Шигабутдина Марджани, 8',
          coordinates: [55.780932, 49.116682], checkIn: '14:00', checkOut: '12:00' },
        { id: 'cosmos', name: 'Cosmos Казань', night: 6150,
          commuteMode: 'transport', commuteShort: '≈25 мин на транспорте', commuteFull: '≈25 мин до офиса', leaveOffset: 30,
          photo: 'hotel-cosmos.webp', address: 'Ул. Лесгафта, 7',
          coordinates: [55.78696, 49.14410], checkIn: '14:00', checkOut: '12:00' },
        { id: 'nogai', name: 'Ногай', night: 5650,
          commuteMode: 'transport', commuteShort: '≈25 мин на транспорте', commuteFull: '≈25 мин до офиса', leaveOffset: 30,
          photo: 'hotel-nogai.webp', address: 'Профсоюзная ул., 16Б',
          coordinates: [55.791623, 49.115219], checkIn: '15:00', checkOut: '12:00' },
        { id: 'tasigo', name: 'Kazan Palace by TASIGO', night: 8190,
          commuteShort: '≈13 мин пешком', commuteFull: '≈13 мин до офиса', leaveOffset: 18,
          photo: 'hotel-tasigo.webp', address: 'Ул. Калинина, 3Б',
          coordinates: [55.782739, 49.137720], checkIn: '15:00', checkOut: '12:00' },
        { id: 'tatarinn', name: 'ТатарИнн', night: 3900,
          commuteShort: '≈20 мин пешком', commuteFull: '≈20 мин пешком до офиса', leaveOffset: 25,
          breakfast: true, photo: 'hotel-tatarinn.jpg', address: 'ул. Шигабутдина Марджани, 6',
          coordinates: [55.781186, 49.116649], checkIn: '14:00', checkOut: '12:00' },
        { id: 'regina', name: 'Регина на Петербургской', night: 4750,
          commuteShort: '≈12 мин пешком', commuteFull: '≈12 мин пешком до офиса', leaveOffset: 17,
          breakfast: true, photo: 'hotel-regina.jpg', address: 'Петербургская ул., 11',
          coordinates: [55.785724, 49.125795], checkIn: '15:00', checkOut: '12:00' },
        { id: 'volga', name: 'Волга', night: 3650,
          commuteMode: 'transport', commuteShort: '≈25 мин на транспорте', commuteFull: '≈25 мин на транспорте до офиса', leaveOffset: 30,
          breakfast: true, photo: 'hotel-volga.jpg', address: 'ул. Саид-Галеева, 1',
          coordinates: [55.7945, 49.0957], checkIn: '14:00', checkOut: '12:00' },
        { id: 'crystal', name: 'Кристалл', night: 4600,
          commuteMode: 'transport', commuteShort: '≈22 мин на транспорте', commuteFull: '≈22 мин на транспорте до офиса', leaveOffset: 27,
          breakfast: true, photo: 'hotel-crystal.jpg', address: 'ул. Рустема Яхина, 8',
          coordinates: [55.789943, 49.101303], checkIn: '14:00', checkOut: '12:00' },
        { id: 'osobnyak', name: 'Особняк на Театральной', night: 4890,
          commuteShort: '≈24 мин пешком', commuteFull: '≈24 мин пешком до офиса', leaveOffset: 29,
          photo: 'hotel-osobnyak.jpg', address: 'Театральная ул., 3',
          coordinates: [55.795525, 49.123646], checkIn: '14:00', checkOut: '12:00' },
        { id: 'shalyapin', name: 'Шаляпин Палас', night: 7150,
          commuteShort: '≈19 мин пешком', commuteFull: '≈19 мин пешком до офиса', leaveOffset: 24,
          breakfast: true, photo: 'hotel-shalyapin.jpg', address: 'Университетская ул., 7/80',
          coordinates: [55.7878, 49.1194], checkIn: '14:00', checkOut: '12:00' },
        { id: 'doubletree', name: 'DoubleTree by Hilton Kazan City Center', night: 8950,
          commuteMode: 'transport', commuteShort: '≈23 мин на транспорте', commuteFull: '≈23 мин на транспорте до офиса', leaveOffset: 28,
          breakfast: true, photo: 'hotel-doubletree.jpg', address: 'ул. Чернышевского, 21',
          coordinates: [55.791871, 49.109576], checkIn: '15:00', checkOut: '12:00' },
        { id: 'ramada', name: 'Ramada by Wyndham Kazan City Centre', night: 8400,
          commuteMode: 'transport', commuteShort: '≈23 мин на транспорте', commuteFull: '≈23 мин на транспорте до офиса', leaveOffset: 28,
          breakfast: true, photo: 'hotel-ramada.jpg', address: 'ул. Чернышевского, 39',
          coordinates: [55.788851, 49.10464], checkIn: '14:00', checkOut: '12:00' },
        { id: 'mirage', name: 'Мираж', night: 9500,
          commuteMode: 'transport', commuteShort: '≈25 мин на транспорте', commuteFull: '≈25 мин на транспорте до офиса', leaveOffset: 30,
          breakfast: true, photo: 'hotel-mirage.jpg', address: 'Московская ул., 5',
          coordinates: [55.794, 49.1038], checkIn: '14:00', checkOut: '12:00' },
        { id: 'luciano', name: 'Luciano Hotel & SPA', night: 13800,
          commuteShort: '≈20 мин пешком', commuteFull: '≈20 мин пешком до офиса', leaveOffset: 25,
          breakfast: true, photo: 'hotel-luciano.jpg', address: 'ул. Островского, 26',
          coordinates: [55.787067, 49.117436], checkIn: '15:00', checkOut: '12:00' }
      ];

      const DEMO_HOTELS = [
        { id: 'office', name: 'Отель у офиса', photo: 'hotel-office.webp', night: 6000, commuteShort: '5 мин пешком', commuteFull: '5 мин пешком до офиса', leaveOffset: 10, breakfast: true },
        { id: 'alt', name: 'Отель Альтернатива', photo: 'hotel-alt.webp', night: 4800, commuteShort: '25 мин на транспорте', commuteFull: '25 мин на транспорте до офиса', leaveOffset: 35, breakfast: true },
        { id: 'plaza', name: 'Центр Плаза', photo: 'hotel-plaza.webp', night: 4500, commuteShort: '18 мин на транспорте', commuteFull: '18 мин на транспорте до офиса', leaveOffset: 28, breakfast: false },
        { id: 'grand', name: 'Гранд Отель', photo: 'hotel-grand.webp', night: 7500, commuteShort: '10 мин пешком', commuteFull: '10 мин пешком до офиса', leaveOffset: 15, breakfast: true }
      ];

      const CITY_HOTEL_POINTS = {
        'Санкт-Петербург': [[59.9325,30.3400],[59.9284,30.3610],[59.9412,30.3139],[59.9491,30.3319]],
        'Екатеринбург': [[56.8375,60.6081],[56.8438,60.6242],[56.8273,60.5947],[56.8482,60.5958]],
        'Новосибирск': [[55.0304,82.9209],[55.0384,82.9350],[55.0235,82.9122],[55.0433,82.9108]],
        'Сочи': [[43.5842,39.7248],[43.5969,39.7182],[43.5767,39.7351],[43.5940,39.7303]],
        'Нижний Новгород': [[56.3229,44.0019],[56.3146,44.0194],[56.3308,44.0089],[56.3190,43.9818]],
        'Самара': [[53.1976,50.0986],[53.1889,50.1118],[53.2034,50.1160],[53.2087,50.1316]]
      };

      const REASON_CHIPS = [
        'Близко к офису',
        'Нет подходящих отелей',
        'Экономия на транспорте',
        'Проживание с командой'
      ];

      function createInitialState() {
        return {
          step: 1, // 1: Новая командировка, 2: Билеты, 3: Гостиница, 4: Статус
          origin: 'Москва',
          dest: '',
          destSearch: '',
          startDay: null,
          endDay: null,
          dateDraft: null,
          meetingId: 'any',
          project: 'Мобильный банк',
          goal: '',

          openPopover: null, // 'origin' | 'dest' | 'dates' | 'project' | null
          searchError: { dest: false, dates: false },

          flightTab: 'out', // 'out' | 'ret'
          showEarlierReturns: false,
          outFlightId: null,
          retFlightId: null,
          hoverFlightId: null,
          timelineCollapsed: {out:true, ret:true},
          hotelStop: false,
          hotelFilter: 'all',
          hotelMapCollapsed: false,
          hotelInspectId: null,

          hotelId: null, // auto-selected to 'office' on first open of Step 3

          infoTip: null, // 'flight' | 'hotel' | null
          reason: '',
          reasonError: false,
          approvalComplete: false,
          statusDetailsOpen: false,
          statusChecksOpen: true
        };
      }

      const employee = {id: 'demo-anton-ch', name: 'Антон Ч.'};
      const approvalStorageKey = 'booking-approval-v1';
      let state = createInitialState();
      let approvalTimer;
      let approvedTrip = null;
      let currentApproval = null;
      let approvalHistory = [];
      let editingTrip = false;
      let visitedEditSections = false;

      function canEditApprovedTrip(record) {
        return record?.result === 'approved' && record.ownerId === employee.id;
      }

      function rememberApproval() {
        try {
          sessionStorage.setItem(approvalStorageKey, JSON.stringify({
            currentApproval, approvedTrip, approvalHistory,
          }));
        } catch {
          // The prototype also works in browsers with storage disabled.
        }
      }

      function restoreApproval() {
        try {
          const saved = JSON.parse(sessionStorage.getItem(approvalStorageKey));
          if (!saved) return;
          currentApproval = saved.currentApproval;
          approvedTrip = currentApproval?.result === 'approved' ? currentApproval : saved.approvedTrip;
          approvalHistory = Array.isArray(saved.approvalHistory) ? saved.approvalHistory : [];
          if (currentApproval) restoreTrip(currentApproval.trip);
          if (currentApproval?.result === 'pending') resolveApproval();
        } catch {
          // Ignore an unreadable or unavailable browser session.
        }
      }

      function snapshot() {
        return {
          origin: state.origin, dest: state.dest, startDay: state.startDay, endDay: state.endDay,
          project: state.project, goal: state.goal, meetingId: state.meetingId, hotelStop: state.hotelStop,
          outFlightId: state.outFlightId, retFlightId: state.retFlightId, hotelId: state.hotelId,
          reason: state.reason, flight: getFlightsTotal(), stay: getHotelTotal(getHotel()), hotel: getHotel() ? hotelName(getHotel()) : null,
          overrun: getOverrunInfo()
        };
      }

      function tripChanges(before, after) {
        if (!before) return [];
        const route = t => t.origin + ' → ' + t.dest;
        const dates = t => t.startDay + '–' + t.endDay + ' декабря';
        const flightTime = (items, id) => {
          const f = items.get(id);
          return f ? f.depart + '–' + f.arrive + ' · ' + f.airline : 'Не выбран';
        };
        const fields = [
          ['Маршрут', route(before), route(after)],
          ['Даты', dates(before), dates(after)],
          ['Рейс туда', flightTime(OUTBOUND_FLIGHT_BY_ID,before.outFlightId), flightTime(OUTBOUND_FLIGHT_BY_ID,after.outFlightId)],
          ['Рейс обратно', flightTime(RETURN_FLIGHT_BY_ID,before.retFlightId), flightTime(RETURN_FLIGHT_BY_ID,after.retFlightId)],
          ['Проживание', before.hotel, after.hotel],
          ['Проект', before.project, after.project],
          ['Авиабилеты', fmt(before.flight), fmt(after.flight)],
          ['Стоимость проживания', fmt(before.stay), fmt(after.stay)],
          ['Цель поездки', before.goal, after.goal],
          ['Время встречи', String(before.meetingId), String(after.meetingId)],
          ['Заезд в отель перед встречей', before.hotelStop ? 'Да' : 'Нет', after.hotelStop ? 'Да' : 'Нет']
        ];
        return fields.filter(([,a,b]) => a !== b);
      }

      function getDirectExchange(trip) {
        if (!editingTrip || !canEditApprovedTrip(approvedTrip)) return null;
        const previous = approvedTrip.trip;
        const baseline = approvedTrip.exchangeBase || previous;
        const protectedFields = ['origin', 'dest', 'startDay', 'endDay', 'project', 'goal', 'meetingId', 'hotelStop'];
        if (protectedFields.some(field => trip[field] !== previous[field])) return null;

        const flightChanges = [
          ['outFlightId', OUTBOUND_FLIGHT_BY_ID],
          ['retFlightId', RETURN_FLIGHT_BY_ID],
        ].filter(([field]) => trip[field] !== previous[field]);
        const hotelChanged = trip.hotelId !== previous.hotelId;
        if (!flightChanges.length && !hotelChanged) return null;
        const withinThreshold = (price, reference) =>
          Number.isFinite(price) && Number.isFinite(reference) && price * 100 <= reference * (100 + DIRECT_EXCHANGE_PERCENT);

        if (flightChanges.length && (trip.overrun.flightOver || flightChanges.some(([field, flights]) => {
          const price = flights.get(trip[field])?.price;
          return !withinThreshold(price, flights.get(previous[field])?.price) ||
            !withinThreshold(price, flights.get(baseline[field])?.price);
        }))) return null;
        if (hotelChanged && (trip.overrun.hotelOver ||
          !withinThreshold(trip.stay, previous.stay) || !withinThreshold(trip.stay, baseline.stay))) return null;

        const plural = flightChanges.length > 1;
        const tickets = plural ? {label:'Заменить билеты', title:'Билеты заменены'}
          : {label:'Заменить билет', title:'Билет заменён'};
        const copy = hotelChanged ? (flightChanges.length
          ? {label: plural ? 'Заменить билеты и отель' : 'Заменить билет и отель',
              title: plural ? 'Билеты и отель заменены' : 'Билет и отель заменены'}
          : {label:'Заменить отель', title:'Отель заменён'}) : tickets;
        const delta = (trip.flight - previous.flight) + (trip.stay - previous.stay);
        return {...copy, delta};
      }

      function markReviewChange(content, previous, key, style = 'value') {
        if (!previous) return content;
        const id = 'old-variant-' + key;
        return `<div class="review-changed review-changed-${style}" tabindex="0" aria-describedby="${id}">
          ${content}<span class="review-change-label" aria-hidden="true">
            <span class="review-change-pill"><span class="review-change-icon"></span><span>Что изменилось</span></span>
          </span>
          <div class="step-peek review-old-variant" id="${id}" role="tooltip">
            <strong class="review-old-title">Старый вариант</strong>${previous}
          </div>
        </div>`;
      }

      function updateReviewChangeLabels() {
        const placements = [...document.querySelectorAll('.review-changed-value')].map(field => {
          const card = field.closest('.review-booking-card');
          const label = field.querySelector(':scope > .review-change-label');
          if (!card || !label?.offsetWidth) return null;
          const bounds = field.getBoundingClientRect();
          let right = card.getBoundingClientRect().right - parseFloat(getComputedStyle(card).paddingRight);
          const date = field.closest('.review-stay-dates > div');
          const nextDate = date?.nextElementSibling?.getBoundingClientRect();
          if (nextDate && Math.abs(nextDate.top - date.getBoundingClientRect().top) < 2) {
            right = Math.min(right, nextDate.left - 8);
          }
          return [field, bounds.right + 16 + label.offsetWidth > right];
        });
        for (const [field, above] of placements.filter(Boolean)) field.toggleAttribute('data-badge-above', above);
      }
      window.addEventListener('resize', updateReviewChangeLabels);
      document.fonts.ready.then(updateReviewChangeLabels);

      function renderReviewPrice(amount, changed) {
        return `<strong${changed ? ' class="review-changed-price"' : ''}>${fmt(amount)}</strong>`;
      }

      function renderPreviousText(value) {
        return `<div class="step-peek-row review-old-text">${esc(value || 'Не указано')}</div>`;
      }

      function contextualChange(changes, field, display = value => value) {
        const change = changes.find(([label]) => label === field);
        if (!change) return '';
        const [, before, after] = change;
        const value = `<strong>${esc(display(after) || 'Не указано')}</strong>`;
        return `<div class="review-context-change"><span>${esc(field)}</span>
          ${markReviewChange(value,renderPreviousText(display(before)),encodeURIComponent(field))}</div>`;
      }

      const statusClock = new Intl.DateTimeFormat('ru-RU', {timeZone:'Europe/Moscow', day:'numeric', month:'long', hour:'2-digit', minute:'2-digit'});
      const statusDate = value => statusClock.format(new Date(value)).replace(' в ', ', ');

      function reviewSchedule(now) {
        const moscowOffset = 3 * 3600000;
        const moscow = new Date(now + moscowOffset);
        if (moscow.getUTCHours() < 16) return now;
        do { moscow.setUTCDate(moscow.getUTCDate() + 1); }
        while (moscow.getUTCDay() === 0 || moscow.getUTCDay() === 6);
        moscow.setUTCHours(9,0,0,0);
        return moscow.getTime() - moscowOffset;
      }

      function resolveApproval() {
        clearTimeout(approvalTimer);
        const firstSubmission = !currentApproval.changes.length && !approvalHistory.length;
        const earliest = currentApproval.sentAt + (firstSubmission ? 5000 : 14000);
        approvalTimer = setTimeout(() => {
          if (!currentApproval || currentApproval.result !== 'pending') return;
          if (Date.now() < earliest) return resolveApproval();
          const acceptedAt = Date.now();
          currentApproval = {...currentApproval, result:'approved', acceptedAt, bookedAt: acceptedAt};
          approvedTrip = currentApproval;
          rememberApproval();
          state.approvalComplete = true;
          if (state.step === 4) render();
        }, Math.max(0, earliest - Date.now()));
      }

      function restoreTrip(trip) {
        Object.assign(state, trip);
        state.step = 4;
        state.approvalComplete = currentApproval?.result === 'approved';
        state.openPopover = null;
        state.infoTip = null;
        state.hoverFlightId = null;
      }

      function openEditTrip(trigger) {
        const from = trigger.getBoundingClientRect();
        const sourceRow = trigger.closest('.trip-edit-actions').getBoundingClientRect();
        const {backgroundColor, borderRadius} = getComputedStyle(trigger);
        const dialog = openDialog('Изменить командировку?', '<p class="help-intro">При изменении дат, маршрута или стоимости<br>может потребоваться повторное согласование</p>'
          + '<div class="trip-edit-actions"><button type="button" class="btn-secondary" data-action="close-dialog">Отмена</button>'
          + '<button type="button" class="btn-primary" data-action="continue-trip-edit">Продолжить</button></div>', false);
        dialog.classList.add('trip-edit-dialog');
        dialog.setAttribute('tabindex', '-1');
        const panel = document.createElement('div');
        panel.className = 'trip-edit-panel';
        panel.append(...dialog.children);
        dialog.append(panel);

        const gutter = 16;
        const padding = 20;
        const width = Math.min(sourceRow.width + padding * 2, document.documentElement.clientWidth - gutter * 2);
        dialog.style.width = width + 'px';
        panel.style.width = width + 'px';
        dialog.showModal();
        const measured = dialog.getBoundingClientRect();
        const innerRow = panel.querySelector('.trip-edit-actions').getBoundingClientRect();
        const clamp = (value, maximum) => Math.max(gutter, Math.min(value, maximum));
        const left = clamp(sourceRow.left - padding, document.documentElement.clientWidth - measured.width - gutter);
        const top = clamp(sourceRow.top - (innerRow.top - measured.top), window.innerHeight - measured.height - gutter);
        const to = {left, top, width:measured.width, height:measured.height};
        Object.assign(dialog.style, {left:left + 'px', top:top + 'px'});
        dialog.focus({preventScroll:true});

        let shellMotion;
        let panelMotion;
        dialog.addEventListener('close', () => {
          shellMotion?.cancel();
          panelMotion?.cancel();
          dialog.removeAttribute('style');
        }, {once:true});
        if (motionPreference.matches || !dialog.animate) return;

        const frame = (rect, color, radius) => ({
          left:rect.left + 'px', top:rect.top + 'px', width:rect.width + 'px', height:rect.height + 'px',
          backgroundColor:color, borderRadius:radius
        });
        const timing = {duration:340, easing:'cubic-bezier(.2,.75,.25,1)'};
        shellMotion = dialog.animate([frame(from, backgroundColor, borderRadius), frame(to, '#fff', '24px')], timing);
        panelMotion = panel.animate([
          {transform:'scale(' + from.width / to.width + ',' + from.height / to.height + ')', opacity:0},
          {transform:'scale(1)', opacity:1}
        ], timing);
      }


      const fmt = (n) => new Intl.NumberFormat('ru-RU').format(n) + '\u00a0₽';
      const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
      const toTime = (m) => String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');

      function pluralNights(n) {
        const mod10 = n % 10;
        const mod100 = n % 100;
        if (mod10 === 1 && mod100 !== 11) return `${n} ночь`;
        if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${n} ночи`;
        return `${n} ночей`;
      }

      function getNights() {
        if (state.startDay && state.endDay && state.endDay > state.startDay) {
          return state.endDay - state.startDay;
        }
        return 2;
      }

      function getDatesLabel() {
        if (!state.startDay) return '';
        if (!state.endDay) return `${state.startDay} декабря — обратно`;
        return `${state.startDay}–${state.endDay} декабря · ${pluralNights(getNights())}`;
      }

      function getShortDates() {
        if (!state.startDay || !state.endDay) return '';
        return `${state.startDay}–${state.endDay} декабря`;
      }

      function getDestObj() {
        return ALL_DEST_CITIES.find(c => c.name === state.dest) || { name: state.dest || 'Казань', locative: state.dest || 'Казани', genitive: state.dest || 'Казани', office: true };
      }

      function getProjectObj() {
        return PROJECTS.find(p => p.name === state.project) || PROJECTS[0];
      }

      function getMeeting() {
        return MEETING_OPTIONS.find(m => m.id === state.meetingId) ||
          (/^\d\d:\d\d$/.test(state.meetingId) ? {id:state.meetingId,label:'К ' + state.meetingId,short:state.meetingId,minutes:minutes(state.meetingId)} : MEETING_OPTIONS[0]);
      }

      function getOutFlight() {
        return OUTBOUND_FLIGHT_BY_ID.get(state.outFlightId) || null;
      }

      function getRetFlight() {
        return RETURN_FLIGHT_BY_ID.get(state.retFlightId) || null;
      }

      function hotelName(hotel) {
        if (hotel.id === 'office' && !getDestObj().office) return 'Отель в центре';
        if (hotel.id === 'plaza' && state.dest !== 'Казань') return 'Сити Плаза';
        return hotel.name;
      }

      function getAvailableHotels(destination = state.dest) {
        if (destination === 'Казань') return KAZAN_HOTELS;
        const points = CITY_HOTEL_POINTS[destination];
        return points ? DEMO_HOTELS.map((hotel, index) => ({...hotel, coordinates: points[index]})) : DEMO_HOTELS;
      }

      function getHotel() {
        return getAvailableHotels().find(h => h.id === state.hotelId) || null;
      }

      function getFlightsTotal() {
        const o = getOutFlight();
        const r = getRetFlight();
        return (o ? o.price : 0) + (r ? r.price : 0);
      }

      function getHotelTotal(hotel) {
        if (!hotel) return 0;
        return hotel.night * getNights();
      }

      function getHotelLimitTotal() {
        return HOTEL_NIGHT_LIMIT * getNights();
      }

      function getFlightOverage(flight) {
        return Math.max(0, (flight?.price || 0) - FLIGHT_LIMIT);
      }

      function getOverrunInfo() {
        const flightOver = [getOutFlight(), getRetFlight()]
          .reduce((total, flight) => total + getFlightOverage(flight), 0);
        const hotel = getHotel();
        const hTotal = getHotelTotal(hotel);
        const hLimit = getHotelLimitTotal();
        const hotelOver = hotel && hTotal > hLimit ? hTotal - hLimit : 0;

        return {
          flightOver,
          hotelOver,
          totalOver: flightOver + hotelOver,
          hasOver: flightOver > 0 || hotelOver > 0
        };
      }

      function getTripTotal() {
        return getFlightsTotal() + getHotelTotal(getHotel());
      }

      function isStep1Complete() {
        return Boolean(state.dest && state.dest !== state.origin && state.startDay && state.endDay);
      }

      function hotelMorningTiming(hotel) {
        const m = getMeeting();
        if (m.minutes === null) return hotel.commuteFull;
        const leave = toTime(m.minutes - hotel.leaveOffset);
        return `К ${m.short} → выход в ${leave} · ${hotel.commuteShort}`;
      }

      function enterStep3() {
        state.step = 3;
        state.openPopover = null;
        state.infoTip = null;
      }

      function renderDestItems() {
        const q = state.destSearch.trim().toLowerCase();
        const offices = OFFICE_CITIES.filter(c => c.name.toLowerCase().includes(q));
        const others = OTHER_CITIES.filter(c => c.name.toLowerCase().includes(q));

        let html = '';
        if (offices.length) {
          html += `<div class="pop-group-title">Города с офисами</div>`;
          html += offices.map(c => `
            <button type="button" class="pop-item ${state.dest === c.name ? 'selected' : ''}" data-action="pick-dest" data-val="${esc(c.name)}">
              <span>${esc(c.name)}</span>
              <span class="office-pill">Офис</span>
            </button>
          `).join('');
        }
        if (others.length) {
          html += `<div class="pop-group-title">Другие города</div>`;
          html += others.map(c => `
            <button type="button" class="pop-item ${state.dest === c.name ? 'selected' : ''}" data-action="pick-dest" data-val="${esc(c.name)}">
              <span>${esc(c.name)}</span>
            </button>
          `).join('');
        }
        if (!offices.length && !others.length) {
          html = `<div style="padding:10px 12px; font-size:13px; color:var(--ink-tertiary);">Город не найден</div>`;
        }
        return html;
      }

      function renderCalendarPopover() {
        const [start, end] = state.dateDraft ?? [state.startDay, state.endDay];
        const weekdays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
        const offset = (new Date(2026, 11, 1).getDay() + 6) % 7;
        const cells = ['<div aria-hidden="true"></div>'.repeat(offset)];
        for (let day = 1; day <= 31; day++) {
          const startEdge = day === start;
          const endEdge = day === end;
          const rangeClass = end && day >= start && day <= end
            ? startEdge ? 'range-start' : endEdge ? 'range-end' : 'range-middle'
            : '';
          cells.push(`<div class="cal-cell ${rangeClass}">
            <button type="button" class="cal-day${startEdge || endEdge ? ' edge' : ''}" data-action="cal-day" data-day="${day}"
              aria-label="${day} декабря" aria-pressed="${startEdge || endEdge}">${day}</button>
          </div>`);
        }

        const hint = end ? `${start}–${end} декабря` : start ? 'Выберите возвращение' : 'Выберите вылет';
        return `<div class="popover cal-pop align-right" data-popover="true" aria-label="Даты поездки">
          <div class="cal-head">
            <span class="cal-month">Декабрь 2026</span>
            <span class="cal-hint" aria-live="polite">${hint}</span>
          </div>
          <div class="cal-grid">
            ${weekdays.map(day => `<div class="cal-wd">${day}</div>`).join('')}
            ${cells.join('')}
          </div>
          ${end ? '<button type="button" class="btn-primary cal-save" data-action="save-dates">Выбрать</button>' : ''}
        </div>`;
      }

      function selectCalendarDay(day) {
        const [start, end] = state.dateDraft ?? [state.startDay, state.endDay];
        if (day === start) state.dateDraft = [end, null];
        else if (day === end) state.dateDraft = [start, null];
        else if (!start || end) state.dateDraft = [day, null];
        else state.dateDraft = [Math.min(start, day), Math.max(start, day)];
      }

      function homePopoverBounds() {
        return (timePicker?.anchor.dataset.timeAnchor === 'home' ? timePicker.element :
          document.querySelector('.search-bar .popover'))?.getBoundingClientRect();
      }

      function stepHomePopover(next, before) {
        state.openPopover = next === 'time' ? null : next;
        state.dateDraft = next === 'dates' ? [state.startDay, state.endDay] : null;
        state.destSearch = '';
        render();
        if (next === 'time') openTimePicker(document.querySelector('[data-time-anchor="home"]'));
        const panel = next === 'time' ? timePicker?.element : document.querySelector('.search-bar .popover');
        if (!before || !panel || motionPreference.matches) return;

        panel.classList.add('popover-travel');
        const after = panel.getBoundingClientRect();
        const x = before.left - after.left;
        const y = before.top - after.top;
        panel.animate([
          {transform:`translate(${x}px,${y}px)`, opacity:.74},
          {transform:'none', opacity:1}
        ], {duration:285,easing:'cubic-bezier(.22,1,.36,1)'});
      }

      function renderProjectOptions() {
        return `<div class="popover project-options" data-popover="true">
          ${PROJECTS.map(p => `
            <button type="button" class="pop-item ${state.project === p.name ? 'selected' : ''}" data-action="pick-project" data-val="${esc(p.name)}">
              <span>${esc(p.name)}</span><small>${esc(p.manager)}</small>
            </button>`).join('')}
        </div>`;
      }

      function renderProjectTrigger(project, triggerClass) {
        const open = state.openPopover === 'project';
        return `<div class="approval-project">
          <button type="button" class="project-trigger ${triggerClass}" data-action="open-pop" data-pop="project" aria-expanded="${open}">${esc(project.name)} ${icon('edit')}</button>
          ${open ? renderProjectOptions() : ''}
        </div>`;
      }

      function renderStep1() {
        const datesText = getDatesLabel();
        const meeting = getMeeting();
        const proj = getProjectObj();
        const hasErr = state.searchError.dest || state.searchError.dates;

        return `
          <div class="start-shell">
            <section class="start-hero" aria-labelledby="start-title">
              <div class="hero-copy">
                <h1 class="start-title" id="start-title" aria-label="Собираемся в командировку"><span class="hero-morph" aria-hidden="true">Собираемся в командировку</span></h1>
                <p>Подберите рейсы и отель, затем отправьте поездку на согласование.</p>
              </div>
              <div class="search-bar">

              <div class="seg">
                <button type="button" class="seg-btn ${state.openPopover === 'origin' ? 'open' : ''}" data-action="open-pop" data-pop="origin" aria-expanded="${state.openPopover === 'origin'}">
                  <span class="seg-label">Откуда</span>
                  <span class="seg-val">${esc(state.origin)}</span>
                </button>
                ${state.openPopover === 'origin' ? `
                  <div class="popover" data-popover="true">
                    ${ORIGIN_CITIES.map(c => `
                      <button type="button" class="pop-item ${state.origin === c ? 'selected' : ''}" data-action="pick-origin" data-val="${esc(c)}">
                        <span>${esc(c)}</span>
                      </button>
                    `).join('')}
                  </div>
                ` : ''}
              </div>

              <div class="seg">
                <button type="button" class="seg-btn ${state.openPopover === 'dest' ? 'open' : ''} ${state.searchError.dest ? 'invalid' : ''}" data-action="open-pop" data-pop="dest" aria-expanded="${state.openPopover === 'dest'}">
                  <span class="seg-label">Куда</span>
                  <span class="seg-val ${!state.dest ? 'placeholder' : ''}">${state.dest ? esc(state.dest) : 'Город назначения'}</span>
                </button>
                ${state.openPopover === 'dest' ? `
                  <div class="popover wide" data-popover="true">
                    <input
                      id="dest-search-input"
                      type="text"
                      class="pop-search"
                      placeholder="Поиск города" aria-label="Поиск города"
                      value="${esc(state.destSearch)}"
                      autocomplete="off"
                    />
                    <div id="dest-list-box">${renderDestItems()}</div>
                  </div>
                ` : ''}
              </div>

              <div class="seg">
                <button type="button" class="seg-btn ${state.openPopover === 'dates' ? 'open' : ''} ${state.searchError.dates ? 'invalid' : ''}" data-action="open-pop" data-pop="dates" aria-expanded="${state.openPopover === 'dates'}">
                  <span class="seg-label">Даты</span>
                  <span class="seg-val ${!datesText ? 'placeholder' : ''}"${datesText ? ` title="${esc(datesText)}"` : ''}>${datesText ? esc(datesText) : 'Туда — обратно'}</span>
                </button>
                ${state.openPopover === 'dates' ? renderCalendarPopover() : ''}
              </div>

              <div class="seg">
                <button type="button" class="seg-btn" data-action="edit-meeting" data-time-anchor="home" aria-haspopup="dialog" aria-expanded="false">
                  <span class="seg-label">В офисе к</span>
                  <span class="seg-val ${meeting.id === 'any' ? 'placeholder' : ''}">${esc(meeting.short)}</span>
                </button>
              </div>
              </div>
            </section>

            ${hasErr ? `
              <div class="search-err" role="alert">
                ${state.searchError.dest && state.searchError.dates
                  ? 'Выберите город назначения и даты поездки'
                  : state.searchError.dest
                    ? (state.dest === state.origin ? 'Города вылета и назначения должны отличаться' : 'Выберите город назначения')
                    : 'Выберите даты вылета и возвращения'}
              </div>
            ` : ''}

            <div class="start-cards">

              <div class="start-card">
                <div class="card-field">
                  <label class="card-label" for="goal-input">Цель поездки</label>
                  <input
                    id="goal-input"
                    type="text"
                    class="text-input"
                    placeholder="Например, конференция"
                    value="${esc(state.goal)}"
                  />
                </div>
                <div class="chips-row" id="goal-chips">
                  ${GOAL_CHIPS.map((g, idx) => `
                    <button type="button" class="chip ${state.goal === g ? 'active' : ''}" data-action="pick-goal" data-idx="${idx}">
                      ${esc(g)}
                    </button>
                  `).join('')}
                </div>
              </div>

              <div class="start-project-column"><div class="start-card project-card">
                <div class="card-field">
                  <span class="card-label">${isStep1Complete() ? 'Проект' : 'Проект и бюджет'}</span>
                  ${editingTrip ? `<div class="select-btn project-readonly">${esc(proj.name)}</div>` : `
                    <button type="button" class="select-btn ${state.openPopover === 'project' ? 'open' : ''}" data-action="open-pop" data-pop="project" aria-expanded="${state.openPopover === 'project'}">
                      <span>${esc(proj.name)}</span>
                      <span style="color:var(--ink-tertiary); display:inline-flex;">${ICON.chevron}</span>
                    </button>
                    ${state.openPopover === 'project' ? renderProjectOptions() : ''}`}
                </div>

                <div class="manager-strip">
                  <img src="./assets/manager.svg" alt="">
                  <div><small>${isStep1Complete() ? 'Согласует' : 'Руководитель'}</small><div>${esc(proj.manager)}</div></div>
                </div>
              </div>
              <button type="button" class="btn-primary start-cta" data-action="find-tickets">Подобрать рейсы и отель</button>
              </div>
            </div>
            <section class="guide" aria-labelledby="guide-title">
              <h2 id="guide-title">Это важно знать</h2>
              <div class="guide-grid">
                ${[['rules','rules','Правила командировок','Что оплачивает компания и как устроен процесс','Смотреть правила'],['limits','notice','Превышение лимита','Как объяснить причину и получить согласование','Что делать при превышении'],['documents','documents','После поездки','Какие документы собрать после возвращения','Список документов']].map(([id,image,title,copy,action]) => `<article class="guide-card">
                  <img src="./assets/${image}.svg" alt=""><h3>${title}</h3><p>${copy}</p>
                  <button type="button" class="btn-secondary" data-action="help" data-id="${id === 'limits' ? 'overrun' : id}">Подробнее<span class="sr-only"> · ${action}</span></button>
                </article>`).join('')}
              </div>
            </section>
          </div>
        `;
      }


      const particleField = '<span class="speed-particles" aria-hidden="true"></span>';

      function renderJourneyFill(progress, cap) {
        return `<div class="journey-progress" data-journey-progress="${progress}" data-journey-cap="${cap}" aria-hidden="true">
          <canvas class="journey-progress-canvas"></canvas>
          <div class="journey-progress-paint">${particleField}</div>
        </div>`;
      }

      function renderStepPreview(stage, content) {
        if (!content) return '';
        return `<div class="step-peek" id="step-peek-${stage}" data-peek="${stage}">${content}</div>`;
      }

      function renderFlightPreview(flight, outbound, trip = state) {
        if (!flight) return '';
        const route = outbound ? [trip.origin, trip.dest] : [trip.dest, trip.origin];
        return `<div class="step-peek-row">
          ${icon('step-plane-blue', 20)}
          <div><strong>${esc(route.join(' – '))}</strong><small>${flight.depart}–${flight.arrive} · ${esc(flight.airline)}</small></div>
          <b>${fmt(flight.price)}</b>
        </div>`;
      }

      function renderHotelPreview(hotel, name, nights, price) {
        if (!hotel) return '';
        return `<div class="step-peek-row">
          <img class="step-peek-photo" src="./assets/${esc(hotel.photo)}" alt="">
          <div><strong>${esc(name)}</strong><small>${pluralNights(nights)}</small></div><b>${fmt(price)}</b>
        </div>`;
      }

      function renderStepsBar() {
        const out = getOutFlight();
        const back = getRetFlight();
        const hotel = getHotel();
        const active = state.step === 5 ? 2 : state.step === 3 ? 1 : 0;
        const cap = active + 1;
        const progress = active ? cap : out && back ? 1 : out ? .985 : .955;
        const flightPreview = renderFlightPreview(out, true) + renderFlightPreview(back, false);
        const hotelPreview = renderHotelPreview(hotel, hotel ? hotelName(hotel) : '', getNights(), getHotelTotal(hotel));
        const summaryPreview = out && back && hotel ? `<div class="step-peek-row">
          ${icon('progress-review', 20)}
          <div><strong>Итого за поездку</strong><small>Согласует ${esc(getProjectObj().manager)}</small></div><b>${fmt(getTripTotal())}</b>
        </div>` : '';
        const completed = [Boolean(out && back), Boolean(hotel), false];
        const steps = [
          [2, 'Билеты', [out, back].filter(Boolean).map(flight => `${flight.depart}–${flight.arrive}`).join(' · ') || 'Туда и обратно', false, flightPreview, 'plane'],
          [3, 'Проживание', hotel ? hotelName(hotel) : state.step === 3 ? 'Не выбрано' : '', !out || !back, hotelPreview, 'stay'],
          [5, 'Сводка', 'Проверьте перед отправкой', !out || !back || !hotel, summaryPreview, 'review']
        ];

        const selection = state.step === 2 || state.step === 3;
        const total = selection && getTripTotal() ? `<div class="trip-heading-total">
          ${state.step === 2 ? '<small class="flight-total-label">Итого</small>' : ''}
          <strong>${fmt(getTripTotal())}</strong>${state.step === 2 ? '' : `<small>${hotel ? 'Билеты и отель' : 'Только билеты'}</small>`}
        </div>` : '';
        return `
          ${selection ? '<div class="selection-hero"><div class="selection-hero-panel">' : ''}
          <div class="trip-heading">
            <div class="review-heading-line">
              <h1>${esc(state.goal || 'Командировка')}</h1>
              ${editingTrip ? `<div class="review-dates-editor">
                <button type="button" class="review-date-trigger" data-action="open-pop" data-pop="review-dates"
                  aria-label="Изменить даты" title="Изменить даты" aria-expanded="${state.openPopover === 'review-dates'}">${icon('edit',16)}</button>
                ${state.openPopover === 'review-dates' ? renderCalendarPopover() : ''}
              </div>` : ''}
            </div>
            <div class="trip-meta"><span>${icon('route')} <span class="trip-meta-route" title="${esc(state.origin)} – ${esc(state.dest)}">${esc(state.origin)} – ${esc(state.dest)}</span></span>
              <span>${icon('date')} ${getShortDates()}</span><span>${icon('stay')} ${pluralNights(getNights())}</span></div>
          </div>
          ${selection ? `<div class="selection-hero-total">${total}</div>` : ''}
          <div class="journey-step-shell">
            <nav class="steps-bar speed-steps" aria-label="Шаги командировки">
              ${renderJourneyFill(progress, cap)}
              ${steps.map(([stage, name, detail, disabled, preview, glyph], i) => `
                <button class="step-card ${i <= active ? 'active' : ''}" type="button"
                  data-action="go-step" data-step="${stage}" ${i === active ? 'aria-current="step"' : ''} ${disabled ? 'disabled' : ''}
                  ${preview ? `aria-describedby="step-peek-${stage}"` : ''}>
                  <span class="sc-dot step-glyph" data-complete="${completed[i]}" aria-hidden="true">
                    ${icon('step-' + glyph + '-glyph',24)}
                    ${completed[i] ? `<span class="step-glyph-blue">${icon('step-' + glyph + '-blue',24)}</span>` : ''}
                  </span>
                  <span><span class="sc-label">${name}</span>${detail ? `<span class="sc-value" title="${esc(detail)}">${esc(detail)}</span>` : ''}</span>
                </button>`).join('')}
            </nav>
            ${steps.map(([stage, , , , preview]) => renderStepPreview(stage, preview)).join('')}
          </div>${selection ? '</div></div>' : ''}`;
      }

      function getArrival(flight) {
        if (!state.hotelStop) return flight.arrMin + TAXI_MINUTES;
        const hotel = getHotel();
        return flight.arrMin + 35 + 10 + (hotel ? hotel.leaveOffset - 5 : 15);
      }

      const weekdays = ['воскресенье','понедельник','вторник','среда','четверг','пятница','суббота'];
      const dayLabel = day => day + ' декабря, ' + weekdays[new Date(2026, 11, day).getDay()];

      function renderTimelineHead(tab, office, status, tone, meeting) {
        const active = state.flightTab === tab;
        const outbound = tab === 'out';
        const collapsed = state.timelineCollapsed[tab];
        const showMeeting = outbound && office && collapsed;
        const statusIcon = tone === 'late' ? icon('budget-alert',16) : tone === 'ok' ? ICON.check : '';
        const statusText = status || 'Наведитесь на рейс';
        const caption = `<span class="tl-title">Таймлайн</span>
          ${(status || active && collapsed) ? `<span class="tl-status ${tone}" title="${esc(statusText)}">${statusIcon}<span class="tl-status-label">${esc(statusText)}</span></span>` : ''}`;
        return `<div class="tl-top">
          <button class="tl-collapse-toggle" type="button" data-action="toggle-timeline" ${active ? '' : 'inert'} aria-expanded="${!collapsed}" aria-controls="journey-chart-${tab}">${caption}</button>
          ${showMeeting ? `<button class="meeting-tag tl-meeting-tag" ${active ? '' : 'inert'} data-action="edit-meeting" data-time-anchor="timeline" aria-haspopup="dialog" aria-expanded="false" type="button">${meeting === null ? 'Указать встречу' : 'Встреча ' + toTime(meeting)} ${icon('edit')}</button>` : ''}
          ${outbound && office ? `<button class="tl-hotel-switch" type="button" ${active ? '' : 'inert'} data-action="toggle-hotel-stop" role="switch" aria-checked="${state.hotelStop}">
            <span class="switch ${state.hotelStop ? 'on' : ''}"><span class="switch-knob"></span></span>Завезти вещи в отель
          </button>` : ''}
          <span class="tl-chevron" aria-hidden="true">${icon('timeline-chevron',14)}</span>
        </div>`;
      }

      function buildTimelineHTML(tab) {
        const active = state.flightTab === tab;
        const chartOpen = !state.timelineCollapsed[tab];
        const chartStart = `<div class="tl-chart-port" data-chart-open="${chartOpen}" ${chartOpen && active ? '' : 'inert'}><div class="tl-body" id="journey-chart-${tab}">`;
        const outbound = tab === 'out';
        const list = outbound ? OUTBOUND_FLIGHT_BY_ID : RETURN_FLIGHT_BY_ID;
        const flight = (active && list.get(state.hoverFlightId)) || (outbound ? getOutFlight() : getRetFlight());
        const meeting = getMeeting().minutes;
        const office = getDestObj().office;
        const stop = outbound && state.hotelStop && office;
        const hotelStopNote = stop ? '<p class="hotel-stop-note">Если приедете до заселения, уточните хранение багажа у отеля.</p>' : '';
        if (!flight) return renderTimelineHead(tab, office, '', 'neutral', meeting) +
          `${chartStart}
            <div class="journey-chart tl-empty-chart">
              <div class="chart-badges">
                ${outbound && office ? `<button class="meeting-tag meeting-add" data-action="edit-meeting"
                  data-time-anchor="timeline" aria-haspopup="dialog" aria-expanded="false" type="button">
                  ${meeting === null ? 'Указать встречу' : 'Встреча ' + toTime(meeting)} ${icon('edit')}
                </button>` : ''}
              </div>
              <div class="journey-track" aria-hidden="true"></div><div class="journey-axis" aria-hidden="true"></div>
              <span class="tl-status neutral tl-empty-prompt">Наведитесь на рейс</span>
            </div>${hotelStopNote}
          </div></div>`;

        const arrival = getArrival(flight);
        const leave = flight.depMin - AIRPORT_MINUTES - TAXI_MINUTES;
        const hasMeeting = outbound && office && meeting !== null;
        const balance = hasMeeting ? meeting - arrival : leave - WORK_END;
        const nearbyMeeting = hasMeeting && meeting >= flight.depMin - 60 && meeting <= arrival + 120;
        const start = outbound
          ? Math.max(0, Math.floor((Math.min(flight.depMin, nearbyMeeting ? meeting : flight.depMin) - 15) / 30) * 30)
          : Math.max(0, Math.floor((Math.min(leave, WORK_END) - 60) / 30) * 30);
        const end = Math.ceil(((outbound ? Math.max(arrival, nearbyMeeting ? meeting : arrival) : flight.arrMin) + 15) / 30) * 30;
        const span = end - start;
        const tickStep = span > 300 ? 60 : 30;
        const tickTimes = [];
        for (let t = start; t <= end; t += tickStep) tickTimes.push(t);
        const pos = value => Math.min(100, Math.max(0, 100 * (value - start) / span));
        const clock = time => toTime(time);
        const durationLabel = value => {
          const hours = Math.floor(value / 60);
          const mins = value % 60;
          return [hours ? hours + ' ч' : '', mins || !hours ? mins + ' мин' : ''].filter(Boolean).join(' ');
        };
        const status = outbound ? (hasMeeting
          ? (balance >= 0 ? 'Успеваете с запасом в ' : 'Опоздание на ') + durationLabel(Math.abs(balance))
          : (office ? 'В офисе ≈' + clock(arrival) : 'Прилёт в ' + flight.arrive))
          : (balance < 0 ? 'Уйти из офиса в ' + clock(leave) : 'Успеете завершить рабочий день');
        const flightSegment = [flight.depMin,flight.arrMin,'flight',`${ICON.airborne} <span class="seg-flight-time">${flight.depart}–${flight.arrive}</span>`];
        const segments = outbound
          ? [flightSegment, ...(office
            ? stop ? [[flight.arrMin,flight.arrMin+35,'taxi','≈35 мин'],[flight.arrMin+35,flight.arrMin+45,'hotel','Отель'],[flight.arrMin+45,arrival,'taxi','≈'+(arrival-flight.arrMin-45)+' мин']]
              : [[flight.arrMin,arrival,'taxi','≈40 мин']]
            : [])]
          : [[WORK_START,Math.min(leave, WORK_END),'work','Рабочий день'],[leave,leave+TAXI_MINUTES,'taxi','Такси'],
            [leave+TAXI_MINUTES,flight.depMin,'airport','Аэропорт'],flightSegment];
        const closeMarkers = nearbyMeeting && Math.abs(pos(meeting) - pos(arrival)) < 16;
        const markerLeft = nearbyMeeting ? Math.min(pos(meeting) + (closeMarkers && arrival <= meeting ? 5 : 0), 92) : 0;

        return `
          ${renderTimelineHead(tab, office, status, (hasMeeting || !outbound) && balance < 0 ? 'late' : 'ok', meeting)}
          ${chartStart}<div class="journey-chart" aria-label="${flight.depart}–${flight.arrive}, ${status}">
            <div class="chart-badges">
              ${outbound && office ? `<span class="arrival-tag ${closeMarkers ? (arrival <= meeting ? 'edge-left' : 'edge-right') : ''}" style="left:${pos(arrival)}%">≈${clock(arrival)}</span>` : ''}
              ${nearbyMeeting ? `<button class="meeting-tag ${closeMarkers && arrival > meeting ? 'edge-left' : ''}" data-action="edit-meeting" data-time-anchor="timeline" aria-haspopup="dialog" aria-expanded="false" type="button"
                style="left:${markerLeft}%">Встреча ${clock(meeting)} ${icon('edit')}</button>` :
                outbound && office ? `<button type="button" class="meeting-tag meeting-add ${pos(arrival) > 70 ? 'chart-badge-left' : ''}" data-action="edit-meeting" data-time-anchor="timeline" aria-haspopup="dialog" aria-expanded="false">${meeting === null ? 'Указать встречу' : 'Встреча ' + clock(meeting)} ${icon('edit')}</button>` : ''}
            </div>
            <div class="journey-track">
              ${tickTimes.map(time => `<i class="journey-rule" style="left:${pos(time)}%"></i>`).join('')}
              ${segments.filter(([from,to]) => to > from).map(([from,to,tone,label]) => `<span class="journey-segment seg-${tone}" style="left:${pos(from)}%;width:${pos(to)-pos(from)}%">${label}</span>`).join('')}
              ${outbound && office ? `<i class="arrival-dot" style="left:${pos(arrival)}%"></i>` : ''}
              ${nearbyMeeting ? `<i class="meeting-line" style="left:${pos(meeting)}%"></i>` : ''}
            </div>
            <div class="journey-axis" aria-hidden="true">${tickTimes.map((time,i) => `<span style="left:${pos(time)}%" class="${i === 0 ? 'first' : i === tickTimes.length - 1 && pos(time) > 95 ? 'last' : ''}">${clock(time)}</span>`).join('')}</div>
          </div>
          ${hotelStopNote}</div></div>`;
      }

      const airportCodes = {'Москва':'SVO','Казань':'KZN','Санкт-Петербург':'LED','Екатеринбург':'SVX',
        'Новосибирск':'OVB','Сочи':'AER','Нижний Новгород':'GOJ','Самара':'KUF'};

      const airlineLogos = {'Победа': 'pobeda', 'Аэрофлот': 'aeroflot', 'ЮТэйр': 'utair'};

      function renderStep2() {
        const routes = [
          ['out', state.origin, state.dest, state.startDay],
          ['ret', state.dest, state.origin, state.endDay]
        ];
        return `<div class="flight-module" data-active-route="${state.flightTab}">
          <div class="flight-direction-dock">
            <div class="dir-tabs" role="group" aria-label="Направление перелёта">
              ${routes.map(([tab, from, to, day]) => `
                <button type="button" class="dir-tab ${state.flightTab === tab ? 'active' : ''}" data-action="flight-tab" data-tab="${tab}"
                  aria-pressed="${state.flightTab === tab}" aria-controls="flight-route-${tab}">
                  ${icon('direction',36)}<span><strong>${esc(from)} – ${esc(to)}</strong><small>${dayLabel(day)}</small></span>
                </button>`).join('')}
            </div>
          </div>
          <div class="flight-routes">
            ${routes.map(([tab, from, to]) => renderFlightRoute(tab, from, to)).join('')}
          </div>
        </div>`;
      }

      function renderFlightRoute(tab, from, to) {
        const active = tab === state.flightTab;
        const outbound = tab === 'out';
        const scheduled = outbound ? OUTBOUND_FLIGHTS : RETURN_FLIGHTS;
        const selected = outbound ? getOutFlight() : getRetFlight();
        const options = selected && !scheduled.includes(selected)
          ? [...scheduled, selected].sort((a, b) => a.depMin - b.depMin) : scheduled;
        const isOverLimit = flight => getFlightOverage(flight) > 0;
        const expanded = state.extraFlights?.[tab] ?? Boolean(selected && isOverLimit(selected));
        const renderCard = flight => renderFlightCard(flight, tab, from, to, active, selected?.id === flight.id, isOverLimit(flight));
        const isEarly = flight => flight.depMin < 12 * 60;
        const earlier = !outbound && options.some(flight => isEarly(flight) && flight.id !== selected?.id);
        const showEarlier = Boolean(state.showEarlierReturns);
        const visible = earlier && !showEarlier ? options.filter(flight => !isEarly(flight) || flight.id === selected?.id) : options;
        const cards = renderApprovalOptions({
          standard: visible.filter(flight => !isOverLimit(flight)),
          extra: visible.filter(isOverLimit),
          open: expanded,
          action: 'extra-flights',
          id: 'flight-extra-options-' + tab,
          title: 'Нет рейсов в лимите',
          renderCard,
        });

        return `<section class="flight-route" id="flight-route-${tab}" data-flight-route="${tab}" data-active="${active}" aria-label="${esc(from)} – ${esc(to)}">
          <div class="timeline-card" id="timeline-card-${tab}" aria-label="План дня">${buildTimelineHTML(tab)}</div>
          <div class="flight-list" aria-label="Доступные рейсы">
            ${earlier ? `<button type="button" class="text-action earlier-flights" data-action="toggle-earlier-returns"
              aria-expanded="${showEarlier}" ${active ? '' : 'inert'}>${showEarlier ? 'Скрыть более ранние рейсы' : 'Показать более ранние рейсы'}</button>` : ''}
            ${cards}
          </div>
        </section>`;
      }

      function renderFlightCard(f, tab, from, to, active, chosen, over) {
        const logo = airlineLogos[f.airline];
        const controls = active ? '' : 'inert';
        return `<article class="flight-card ${chosen ? 'selected' : ''}" data-hover-flight="${f.id}" ${active ? 'tabindex="0"' : ''}
          ${chosen ? `aria-label="Выбранный рейс ${f.depart}–${f.arrive}"` : ''}>
          <div class="fc-route">
            <span class="fc-end"><strong class="fc-time">${f.depart}</strong><span class="fc-city">${airportCodes[from] || '—'}</span></span>
            <div class="fc-duration"><span>В пути ${f.duration}</span><span class="fc-connector" aria-hidden="true"></span><span class="fc-direct">Прямой</span></div>
            <span class="fc-end"><strong class="fc-time">${f.arrive}</strong><span class="fc-city">${airportCodes[to] || '—'}</span></span>
          </div>
          <div class="fc-airline">${logo ? `<img class="airline-logo" src="./assets/airline-${logo}.svg" width="54" height="24" alt="">` : icon('flight',24)}${esc(f.airline)}<span class="fc-bag">${f.bag} ${icon('bag',24)}</span></div>
          <div class="fc-right" ${controls}><strong class="fc-price">${fmt(f.price)}</strong><small class="${over ? 'over-price' : ''}">${over ? 'Выше лимита' : 'В лимите'}</small></div>
          <div class="fc-actions" ${controls}><button type="button" class="flight-choose" data-action="pick-${tab}" data-id="${f.id}" aria-pressed="${chosen}">${chosen ? 'Выбран' : 'Выбрать'}</button>
            <button type="button" class="text-action" data-action="flight-details" data-id="${f.id}">Подробнее <span class="flight-details-chevron" aria-hidden="true"></span></button></div>
        </article>`;
      }

      function renderApprovalOptions({standard, extra, open, action, id, title, renderCard}) {
        const withinLimit = standard.map(renderCard).join('');
        if (!extra.length) return withinLimit;
        return withinLimit + `<section class="extra-approval-options${action === 'extra-flights' ? ' flight-extra-list' : ''}" aria-labelledby="${id}-title">
          <div class="extra-approval-intro">
            <span class="extra-approval-avatar" aria-hidden="true"></span>
            <div class="extra-approval-copy">
              <h2 id="${id}-title">${standard.length ? 'Ничего не подошло?' : title}</h2>
              <p>Можешь посмотреть ещё варианты,<br>но их нужно дополнительно согласовать</p>
            </div>
            <button type="button" class="btn-secondary" data-action="${action}" aria-expanded="${Boolean(open)}" aria-controls="${id}">
              ${open ? 'Скрыть варианты' : 'Посмотреть'}
            </button>
          </div>
          <div id="${id}"${open ? '' : ' hidden'}>${open ? extra.map(renderCard).join('') : ''}</div>
        </section>`;
      }

      function renderReviewBookings(editable, changes = [], before = null) {
        const out = getOutFlight();
        const back = getRetFlight();
        const hotel = getHotel();
        const nights = getNights();
        const date = day => `${day} декабря, ${['вс','пн','вт','ср','чт','пт','сб'][new Date(2026, 11, day).getDay()]}`;
        const flight = (item, from, to, day, glyph) => {
          const outbound = glyph === 'review-out';
          const field = outbound ? 'Рейс туда' : 'Рейс обратно';
          const key = outbound ? 'flight-out' : 'flight-ret';
          const oldId = before?.[outbound ? 'outFlightId' : 'retFlightId'];
          const oldFlight = (outbound ? OUTBOUND_FLIGHT_BY_ID : RETURN_FLIGHT_BY_ID).get(oldId);
          const change = changes.find(([name]) => name === field);
          const previous = oldId && oldId !== item.id
            ? renderFlightPreview(oldFlight, outbound, before) || renderPreviousText(change?.[1])
            : change ? renderPreviousText(change[1]) : '';
          const oldDay = before?.[outbound ? 'startDay' : 'endDay'];
          const flightDate = `<span>${date(day)}</span>`;
          const displayedDate = markReviewChange(flightDate, oldDay && oldDay !== day ? renderPreviousText(date(oldDay)) : '', key + '-date');
          if (editable) {
            const route = `<div class="review-flight-route">
              ${icon(glyph,24)}
              <span class="fc-end"><strong class="fc-time">${item.depart}</strong><span class="fc-city">${airportCodes[from] || '—'}</span></span>
              <div class="fc-duration"><span>В пути ${item.duration}</span><span class="fc-connector" aria-hidden="true"></span><span class="fc-direct">Прямой</span></div>
              <span class="fc-end"><strong class="fc-time">${item.arrive}</strong><span class="fc-city">${airportCodes[to] || '—'}</span></span>
            </div>`;
            return `<div class="review-flight">
              ${displayedDate}
              ${markReviewChange(route,previous,key,'route')}
            </div>`;
          }
          const flightInfo = `<span class="review-flight-info"><span>${esc(from)} – ${esc(to)}</span>
            <strong>${date(day)} · ${item.depart}–${item.arrive} · ${esc(item.airline)}</strong></span>`;
          const oldInfo = previous || (oldDay && oldDay !== day ? renderPreviousText(date(oldDay)) : '');
          return `<div class="review-booking-row">
            ${icon(glyph,24)}
            ${markReviewChange(flightInfo,oldInfo,key,'route')}
            <span class="review-price">${fmt(item.price)}</span>
          </div>`;
        };
        const hotelChange = changes.find(([name]) => name === 'Проживание');
        const oldHotel = before && getAvailableHotels(before.dest).find(option => option.id === before.hotelId);
        const hotelChanged = hotelChange || (before && before.hotelId !== hotel.id);
        const previousHotel = hotelChanged
          ? renderHotelPreview(oldHotel, before?.hotel || hotelChange?.[1], before ? before.endDay - before.startDay : 0, before?.stay)
            || renderPreviousText(hotelChange?.[1])
          : '';
        const edit = step => editable ? `<button class="text-action" data-action="go-step" data-step="${step}">Изменить</button>` : '';
        const nightsLabel = nights === 2 ? 'две ночи' : pluralNights(nights);
        return `<div class="review-booking-stack">
          <section class="review-booking" aria-labelledby="review-itinerary-title">
            <div class="review-booking-card">
              <header><h2 id="review-itinerary-title">Билеты</h2>${edit(2)}</header>
              ${contextualChange(changes, 'Маршрут')}${before ? '' : contextualChange(changes, 'Даты')}
              ${contextualChange(changes, 'Цель поездки')}
              ${contextualChange(changes, 'Время встречи', value => MEETING_OPTIONS.find(option => option.id === value)?.label || value)}
              ${flight(out, state.origin, state.dest, state.startDay, 'review-out')}
              ${flight(back, state.dest, state.origin, state.endDay, 'review-back')}
            </div>
            <div class="review-booking-total"><span>Итого туда и обратно</span><div class="review-price">${renderReviewPrice(getFlightsTotal(), changes.some(([field]) => field === 'Авиабилеты'))}</div></div>
          </section>
          <section class="review-booking" aria-labelledby="review-stay-title">
            <div class="review-booking-card">
              <header><h2 id="review-stay-title">Проживание</h2>${edit(3)}</header>
              ${editable ? `<div class="review-stay">
                <img src="./assets/${esc(hotel.photo)}" alt="">
                <div class="review-stay-information">
                  <div>${markReviewChange(`<strong>${esc(hotelName(hotel))}</strong>`,previousHotel,'hotel')}
                    <span>${esc(hotel.roomType || (hotel.id === 'alt' ? 'Студия' : 'Стандартный номер'))}</span>
                  </div>
                  <ul class="hc-features review-stay-features">
                    ${getDestObj().office ? `<li class="hc-walk">${icon(hotel.commuteMode === 'transport' ? 'transport' : 'walk')} ${esc(hotel.commuteFull)}</li>` : ''}
                    ${hotel.breakfast ? `<li>${icon('breakfast')} Завтрак</li>` : ''}
                  </ul>
                  <div class="review-stay-dates">
                    <div>${markReviewChange(`<strong>${state.startDay} декабря</strong>`,before && before.startDay !== state.startDay ? renderPreviousText(before.startDay + ' декабря') : '', 'hotel-check-in')}<span>Заезд с ${hotel.checkIn || '14:00'}</span></div>
                    <div>${markReviewChange(`<strong>${state.endDay} декабря</strong>`,before && before.endDay !== state.endDay ? renderPreviousText(before.endDay + ' декабря') : '', 'hotel-check-out')}<span>Выезд до ${hotel.checkOut || '12:00'}</span></div>
                  </div>
                </div>
              </div>` : `<div class="review-booking-row">${icon('review-hotel',24)}${markReviewChange(`<span>${esc(hotelName(hotel))}</span>`,previousHotel,'hotel')}
                <span class="review-price">${fmt(hotel.night)} за ночь</span></div>`}
              ${contextualChange(changes, 'Заезд в отель перед встречей')}
            </div>
            <div class="review-booking-total"><span>Итого за ${nightsLabel}</span><div class="review-price">${renderReviewPrice(getHotelTotal(hotel), changes.some(([field]) => field === 'Стоимость проживания'))}</div></div>
          </section>
        </div>`;
      }

      function needsOverrunExplanation(trip, exchange) {
        return trip.overrun.hasOver && !exchange && !(editingTrip && approvedTrip?.trip.overrun?.hasOver);
      }

      function renderReview() {
        const {flightOver, hotelOver} = getOverrunInfo();
        const label = flightOver && hotelOver ? 'поездку' : flightOver ? 'билеты' : 'проживание';
        const next = flightOver && hotelOver ? 'другие билеты или отель' : flightOver ? 'другие билеты' : 'другой отель';
        const options = hotelOver ? REASON_CHIPS : ['Подходит время рейса', 'Нет подходящих рейсов'];
        const trip = snapshot();
        const exchange = getDirectExchange(trip);
        const changes = editingTrip ? tripChanges(approvedTrip.trip, trip) : [];
        const showReason = needsOverrunExplanation(trip, exchange);
        const totalGroup = `<div class="review-total-group">
              <div id="review-total-assistant"><div id="review-assistant-slot">${renderReviewAssistant()}</div></div>
              <div class="review-grand-total" id="review-grand-total"><span>Итого</span><strong>${fmt(getTripTotal())}</strong></div>
            </div>`;
        return `<section class="review-finish${showReason ? ' with-reason' : ''}" aria-label="Сводка поездки">
          ${renderReviewBookings(true, changes, editingTrip ? approvedTrip.trip : null)}
          ${showReason ? `<div class="review-justification-stack">
            <section class="review-justification" aria-labelledby="review-reason-title">
              <h2 id="review-reason-title">Дополнительное согласование</h2>
              <p>Расходы на ${label} требуют дополнительного согласования. Объясните свой выбор.</p>
              <textarea id="reason-textarea" class="reason-area" rows="3" aria-label="Причина превышения лимита"
                aria-invalid="${state.reasonError}" placeholder="Причина превышения лимита">${esc(state.reason)}</textarea>
              <div class="review-justification-options" id="reason-chips">
                ${options.map(reason => `<button type="button" class="overrun-chip ${state.reason === reason ? 'active' : ''}"
                  data-action="pick-reason" data-reason="${esc(reason)}" aria-pressed="${state.reason === reason}">${esc(reason)}</button>`).join('')}
              </div>
              <p class="review-agreement-note">Руководитель рассмотрит поездку и превышение лимита в одной заявке. Если дополнительные расходы не одобрят, предложим выбрать ${next}.</p>
            </section>
            <div id="review-reason-assistant"></div>
            ${totalGroup}
          </div>` : ''}
          <footer class="review-footer">
            <div class="review-project">
              <div class="approval-line"><span>Проект</span>${editingTrip
                ? `<strong>${esc(getProjectObj().name)}</strong>`
                : renderProjectTrigger(getProjectObj(), '')}</div>
              ${!exchange ? `<div class="approval-line"><span>${editingTrip ? 'Повторно согласует' : 'Согласует поездку'}</span><strong>${esc(getProjectObj().manager)}</strong></div>` : ''}
              ${showReason && editingTrip && changes.length ? '<button type="button" class="text-action review-cancel-pending" data-action="cancel-trip-edit">Отменить правки</button>' : ''}
            </div>
            ${showReason ? '' : totalGroup}
          </footer>
        </section>`;
      }

      let reviewReasonPending = false;
      let reviewReasonTimer;

      function renderReviewAssistant() {
        const trip = snapshot();
        const exchange = getDirectExchange(trip);
        const needsReason = needsOverrunExplanation(trip, exchange) && (!state.reason.trim() || reviewReasonPending);
        const changed = !editingTrip || tripChanges(approvedTrip.trip, trip).length > 0;
        const unchangedAction = `<button type="button" class="btn-primary" data-action="cancel-trip-edit">${visitedEditSections ? 'Вернуться к командировке' : 'Назад'}</button>`;
        const message = needsReason ? 'Напишите короткое пояснение, почему выбрали вариант выше лимита.'
          : exchange ? 'Можно заменить без повторного согласования.'
          : changed ? (editingTrip ? 'Правки готовы к повторному согласованию.' : 'Всё готово к согласованию!') : 'В заявке пока нет изменений.';
        const action = !needsReason && changed ? `<button type="button" class="btn-primary" data-action="submit-trip">
          ${exchange ? exchange.label : editingTrip ? 'На повторное согласование' : 'Отправить на согласование'}
        </button>` : !changed && !needsReason ? unchangedAction : '';
        const canCancel = editingTrip && changed && !needsReason;
        const cancelAction = '<button type="button" class="flight-choose review-cancel-edit" data-action="cancel-trip-edit">Отменить правки</button>';
        const reviewActions = exchange ? action + cancelAction : cancelAction + action;
        return `<div class="trip-continuation is-inline${canCancel ? ' has-review-actions' : ''}" data-avatar-mood="${needsReason ? 'curious' : changed ? 'happy' : 'neutral'}" data-assistant-key="review-${needsReason ? 'reason' : exchange ? 'exchange' : changed ? 'total' : 'unchanged'}">
          <span class="trip-avatar" aria-hidden="true"></span>
          <div class="trip-assistant">
            <p class="trip-assistant-message" role="status">${message}</p>
            ${canCancel ? `<div class="review-assistant-actions">${reviewActions}</div>` : action}
          </div>
        </div>`;
      }

      function scheduleReviewApproval(delay) {
        clearTimeout(reviewReasonTimer);
        const update = () => {
          const slot = document.getElementById('review-assistant-slot');
          if (!slot) return;
          const template = document.createElement('template');
          template.innerHTML = renderReviewAssistant();
          const next = template.content.firstElementChild;
          if (slot.firstElementChild?.dataset.assistantKey === next.dataset.assistantKey) return;
          window.tripAssistant.capture();
          if (next.dataset.assistantKey === 'review-total') {
            const total = document.getElementById('review-grand-total');
            const {top, bottom} = total.getBoundingClientRect();
            if (top < 12 || bottom + 56 > window.innerHeight) {
              total.scrollIntoView({block: 'center', behavior: 'instant'});
            }
          }
          slot.replaceChildren(template.content);
          syncTripAvatar(document.getElementById('app'));
        };
        const currentPhase = document.querySelector('#review-assistant-slot .trip-continuation')?.dataset.assistantKey;
        if (!state.reason.trim()) {
          reviewReasonPending = false;
          update();
          return;
        }
        if (currentPhase === 'review-total') return;
        reviewReasonPending = true;
        reviewReasonTimer = setTimeout(() => {
          reviewReasonPending = false;
          update();
        }, delay);
      }

      const HELP = {
  "limits": [
    "Ориентиры по лимитам",
    "При выборе билетов и отеля покажем ориентиры по бюджету. Если вариант дороже, можно объяснить выбор при согласовании.",
    "Авиабилеты по России",
    "Ориентир по стоимости виден при выборе рейса.",
    "Отели в Казани и регионах",
    "до 5 000 ₽ за ночь",
    "Отели в Москве и Петербурге",
    "до 7 000 ₽ за ночь",
    "Суточные",
    "700 ₽ в день"
  ],
  "approval": [
    "Согласование и покупка",
    "Поездку согласует руководитель выбранного проекта. До его одобрения деньги не списываются.",
    "Автопокупка",
    "После одобрения оплатим билеты и отель с бюджета проекта и пришлём документы.",
    "Цена фиксируется при покупке",
    "Если билет подорожает больше чем на 10%, запросим подтверждение."
  ],
  "documents": [
    "Документы после поездки",
    "За билеты и отель, оформленные через сервис, документы автоматически попадут в бухгалтерию.",
    "Посадочные талоны",
    "Сохраните электронные копии.",
    "Суточные",
    "Придут на зарплатную карту за день до вылета. Отчёт по ним не нужен.",
    "Такси до аэропорта",
    "Оплачивается через корпоративный аккаунт."
  ],
  "rules": [
    "Правила командировок",
    "Компания оплачивает дорогу, проживание с завтраком, корпоративное такси и суточные.",
    "Перелёт",
    "Выбирайте экономкласс с багажом. Прямые рейсы в приоритете.",
    "Отель",
    "Выбирайте по времени в пути до офиса. Ориентир по цене виден при подборе.",
    "Перенос или отмена",
    "Заявку можно отозвать. Для обмена купленных билетов обратитесь в поддержку."
  ],
  "overrun": [
    "Если поездка дороже лимита",
    "Можно выбрать вариант дороже ориентира и объяснить, почему он подходит лучше.",
    "Добавьте комментарий",
    "Поле появится в панели бюджета. Руководитель увидит причину и сумму превышения.",
    "Пример",
    "Отель рядом с офисом позволяет успеть на утреннюю встречу и сэкономить на такси."
  ]
};

      function openDialog(title, content, show = true) {
        const dialog = document.getElementById('help-dialog');
        dialog.classList.remove('trip-edit-dialog', 'trip-edit-revealed');
        dialog.removeAttribute('tabindex');
        dialog.innerHTML = `<button class="dialog-close" type="button" data-action="close-dialog" aria-label="Закрыть">×</button>
          <h2 id="help-title">${title}</h2>${content}`;
        if (show && !dialog.open) dialog.showModal();
        return dialog;
      }

      function renderHotelCard(hotel) {
        const selected = state.hotelId === hotel.id;
        const total = getHotelTotal(hotel);
        const excess = Math.max(0, total - getHotelLimitTotal());
        const inspected = state.hotelInspectId === hotel.id;
        const byTransport = hotel.commuteMode === 'transport' || hotel.commuteShort.includes('на транспорте');
        return `<article class="hotel-card${selected ? ' selected' : ''}${inspected ? ' inspected' : ''}" data-hotel-id="${hotel.id}">
          <img class="hc-photo" src="./assets/${hotel.photo}" width="442" height="232" alt="" loading="lazy">
          ${hotel.coordinates ? `<button ${state.hotelMapCollapsed ? 'inert hidden' : ''} type="button" class="hotel-inspect-hit" data-action="inspect-hotel" data-id="${hotel.id}"
            aria-label="Показать на карте: ${esc(hotelName(hotel))}" aria-controls="hotel-map-panel"></button>` : ''}
          <div class="hc-details">
            <div class="hc-top"><h2 class="hc-name">${esc(hotelName(hotel))}</h2>
              ${hotel.rating ? `<span class="hc-rating" aria-label="Оценка ${hotel.rating} из 10">${hotel.rating}</span>` : ''}
            </div>
            <ul class="hc-features">
              ${getDestObj().office ? `<li class="${byTransport ? 'hc-transit' : 'hc-walk'}" title="${esc(hotel.commuteShort)}">${icon(byTransport ? 'transport' : 'walk')} ${esc(hotel.commuteFull)}</li>` : ''}
              ${hotel.breakfast ? `<li>${icon('breakfast')} Завтрак</li>` : ''}
            </ul>
          </div>
          <div class="hc-bottom">
            <div class="hc-cost"><strong aria-label="${fmt(total)} за ${pluralNights(getNights())}">${fmt(total)}</strong><small class="hc-sub">${excess ? 'Выше лимита' : 'В лимите'}</small></div>
            <button type="button" class="flight-choose hotel-choose" data-action="pick-hotel" data-id="${hotel.id}"
              aria-label="${selected ? 'Выбран' : 'Выбрать'}: ${esc(hotelName(hotel))}" aria-pressed="${selected}">${selected ? 'Выбран' : 'Выбрать'}</button>
          </div>
        </article>`;
      }

      function renderStep3() {
        const hotels = getAvailableHotels();
        const hasMap = hotels.some(hotel => hotel.coordinates);
        const collapsed = hasMap && state.hotelMapCollapsed;
        const filters = [
          ['all','Все',() => true],
          ['breakfast','С завтраком',hotel => hotel.breakfast],
          ['near','До офиса меньше 10 минут',hotel => hotel.leaveOffset < 15]
        ];
        const filter = filters.find(([id]) => state.hotelFilter === id) || filters[0];
        const shown = hotels.filter(filter[2]);
        const standard = shown.filter(h => getHotelTotal(h) <= getHotelLimitTotal());
        const extra = shown.filter(h => getHotelTotal(h) > getHotelLimitTotal());
        return `
          <div class="hotels-layout${hasMap ? ' has-map' : ''}${collapsed ? ' map-collapsed' : ''}">
          <div class="hotel-scroll-column">
            <div class="hotel-search-tools">
              <div class="hotel-filters" aria-label="Фильтры отелей">${filters.filter(([id]) => id !== 'near' || getDestObj().office).map(([id,label]) =>
                `<button type="button" class="chip ${state.hotelFilter === id ? 'active' : ''}" data-action="hotel-filter" data-id="${id}" aria-pressed="${state.hotelFilter === id}">${label}</button>`).join('')}</div>
            </div>
            <section class="hotel-list" aria-label="Отели в ${esc(getDestObj().locative)}">
              ${shown.length ? renderApprovalOptions({standard, extra,
                open: state.extraHotels ?? extra.some(hotel => hotel.id === state.hotelId),
                action: 'extra-hotels', id: 'hotel-extra-options', title: 'Нет отелей в лимите', renderCard: renderHotelCard}) : '<p class="hotel-empty">По этому фильтру отелей нет</p>'}
            </section>
          </div>
            ${hasMap ? `<section class="map-shell" aria-label="Карта отелей">
              <div class="hotel-map-panel" id="hotel-map-panel">
                <div class="map-canvas" data-hotel-map ${state.dest === 'Казань' ? 'data-kazan-map' : ''}></div>
                <button type="button" class="btn-secondary hotel-map-toggle" data-action="toggle-hotel-map"
                  aria-expanded="${!collapsed}" aria-controls="hotel-map-panel">${hotelMapToggleContent(collapsed)}</button>
              </div>
            </section>` : ''}
          </div>`;
      }

      function hotelMapToggleContent(collapsed) {
        return `<img src="./assets/map-${collapsed ? 'show' : 'hide'}.svg" width="24" height="24" alt="">${collapsed ? 'Смотреть на карте' : 'Свернуть карту'}`;
      }

      let hotelMap = null;
      const hotelMapPadding = {padding:[54,48], maxZoom:16};

      function updateHotelMapFrame(shell) {
        const rect = shell.getBoundingClientRect();
        const normalTop = Math.min(rect.top + scrollY, window.innerHeight - 224);
        const workspace = shell.closest('.selection-workspace');
        const dockTop = Number(workspace.dataset.controlsTop) || 24;
        const top = Math.max(24, Math.min(normalTop, Math.max(rect.top, Math.min(dockTop, window.innerHeight - 224))));
        const previousTop = parseFloat(shell.style.getPropertyValue('--map-top'));
        shell.style.setProperty('--map-top', top + 'px');
        shell.style.setProperty('--map-right-edge', rect.right + 'px');
        shell.style.setProperty('--map-width', rect.width + 'px');
        if (hotelMap?.slot.closest('.map-shell') === shell && previousTop !== top && matchMedia('(min-width:741px)').matches) {
          const {map} = hotelMap;
          map.invalidateSize({pan:false, debounceMoveend:true});
          if (Number.isFinite(previousTop)) map.panBy([0, top - previousTop], {animate:false});
        }
      }

      function setHotelMapView(collapsed, animate = false) {
        if (!hotelMap) return;
        const {map, layer, slot, office, bounds} = hotelMap;
        map.stop();
        const pane = map.getPane('markerPane');
        pane.inert = collapsed;
        for (const name of ['dragging', 'scrollWheelZoom', 'touchZoom', 'doubleClickZoom', 'boxZoom', 'keyboard']) {
          map[name][collapsed ? 'disable' : 'enable']();
        }
        if (collapsed && animate) {
          map.once('zoomend', () => {
            if (hotelMap?.map === map && state.hotelMapCollapsed) hotelMap.layer?.setStreetLabels(false);
          });
        } else {
          layer?.setStreetLabels(!collapsed);
        }
        slot.setAttribute('aria-label', office
          ? (collapsed ? 'Карта Казани с офисом Т-Банка' : 'Карта Казани с офисом Т-Банка и отелями')
          : `Карта ${getDestObj().genitive}${collapsed ? '' : ' с отелями'}`);

        if (collapsed) {
          const zoom = 16;
          const center = office
            ? map.unproject(map.project(office.coordinates, zoom).add([0, map.getSize().y / 4]), zoom)
            : bounds.getCenter();
          if (animate) map.flyTo(center, zoom, {duration:.44});
          else map.setView(center, zoom, {animate:false});
        } else if (animate) {
          map.flyToBounds(bounds, {...hotelMapPadding, duration:.36});
        } else {
          map.fitBounds(bounds, {...hotelMapPadding, animate:false});
        }
      }
      let hotelHoverId = null;

      function highlightHotel(id, pan = false) {
        hotelHoverId = id;
        document.querySelectorAll('[data-hotel-id]').forEach(card => {
          card.classList.toggle('map-highlighted', card.dataset.hotelId === id);
        });
        if (!hotelMap) return;
        for (const {hotels, marker} of hotelMap.markers) {
          const hovered = hotels.some(hotel => hotel.id === id);
          const selected = hotels.some(hotel => hotel.id === state.hotelId);
          marker.getElement()?.classList.toggle('map-highlighted', hovered);
          marker.setZIndexOffset(hovered ? 1000 : selected ? 500 : 0);
          if (hovered && hotels.length === 1) marker.openTooltip();
          else marker.closeTooltip();
          if (hovered && pan && !state.hotelMapCollapsed) hotelMap.map.panInside(marker.getLatLng(), {padding:[50,44],animate:true});
        }
      }

      function inspectHotel(id, scrollToCard = false) {
        if (state.hotelMapCollapsed) return;
        state.hotelInspectId = id;
        for (const {hotels, marker} of hotelMap?.markers || []) {
          marker.getElement()?.classList.toggle('inspected', hotels.length === 1 && hotels[0].id === id);
        }
        highlightHotel(id, !scrollToCard);
        if (!scrollToCard) return;
        const card = document.querySelector(`[data-hotel-id="${id}"]`);
        card?.scrollIntoView({block:'start', behavior:motionPreference.matches ? 'instant' : 'smooth'});
      }

      function hotelCardFrom(target) {
        return target?.closest?.('[data-hotel-id]');
      }

      document.addEventListener('pointerover', event => {
        const card = hotelCardFrom(event.target);
        if (event.pointerType !== 'touch' && card && card !== hotelCardFrom(event.relatedTarget)) highlightHotel(card.dataset.hotelId, true);
      });
      document.addEventListener('pointerout', event => {
        const card = hotelCardFrom(event.target);
        if (card && card !== hotelCardFrom(event.relatedTarget)) highlightHotel(null);
      });
      document.addEventListener('focusin', event => {
        const card = hotelCardFrom(event.target);
        if (card) highlightHotel(card.dataset.hotelId, true);
      });
      document.addEventListener('focusout', event => {
        const card = hotelCardFrom(event.target);
        if (card && card !== hotelCardFrom(event.relatedTarget)) highlightHotel(null);
      });

      async function attachHotelBasemap(map, slot) {
        try {
          const layer = await window.createHotelBasemap({labels:!state.hotelMapCollapsed});
          if (hotelMap?.map !== map) return;
          hotelMap.layer = layer;
          layer.addTo(map);
          layer.setStreetLabels(!state.hotelMapCollapsed);
        } catch (error) {
          if (hotelMap?.map !== map) return;
          console.warn('Не удалось загрузить карту отелей', error);
          const message = document.createElement('p');
          message.className = 'map-unavailable';
          message.textContent = 'Карта не загрузилась';
          slot.append(message);
        }
      }

      function updateHotelMap(app) {
        const slot = app.querySelector('[data-hotel-map]');
        if (!slot || (hotelMap && hotelMap.destination !== state.dest)) {
          hotelMap?.frameObserver.disconnect();
          hotelMap?.map.remove();
          hotelMap = null;
          hotelHoverId = null;
          if (!slot) return;
        }
        const L = window.L;
        if (!L) {
          slot.innerHTML = '<p class="map-unavailable">Карта не загрузилась.</p>';
          return;
        }

        const shell = slot.closest('.map-shell');
        updateHotelMapFrame(shell);
        if (!hotelMap) {
          const office = state.dest === 'Казань' ? KAZAN_OFFICE : null;
          const coordinates = getAvailableHotels().map(hotel => hotel.coordinates);
          if (office) coordinates.push(office.coordinates);
          const bounds = L.latLngBounds(coordinates);
          const map = L.map(slot, {
            scrollWheelZoom:false, zoomAnimationThreshold:8, minZoom:11, maxZoom:19, zoomSnap:.5,
            maxBounds: office ? [[55.71,49.05],[55.87,49.24]] : bounds.pad(3), maxBoundsViscosity:.8
          });
          map.zoomControl.setPosition('topright');
          map.attributionControl.setPrefix(false);
          map.attributionControl.addAttribution('© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>');
          if (office) {
            L.marker(office.coordinates, {
              icon: L.divIcon({className:'hotel-map-office', html:icon('map-bank',36), iconSize:[36,36], iconAnchor:[18,18]}),
              alt:'ИТ-хаб Т-Банка', title:'ИТ-хаб Т-Банка'
            }).addTo(map).bindPopup(`<strong>ИТ-хаб Т-Банка</strong><br>${office.address}`);
          }
          const frameObserver = new ResizeObserver(() => {
            const currentShell = slot.closest('.map-shell');
            if (!currentShell?.isConnected) return;
            updateHotelMapFrame(currentShell);
            map.invalidateSize({pan:false});
          });
          frameObserver.observe(document.documentElement);
          hotelMap = {slot,map,frameObserver,office,bounds,destination:state.dest,markers:[],hotels:[]};
          setHotelMapView(state.hotelMapCollapsed);
          map.on('zoomend', placeHotelPrices);
          attachHotelBasemap(map, slot);
        } else {
          slot.replaceWith(hotelMap.slot);
          hotelMap.map.invalidateSize({pan:false});
        }

        const visible = new Set([...app.querySelectorAll('[data-hotel-id]')].map(card => card.dataset.hotelId));
        hotelMap.hotels = getAvailableHotels().filter(hotel => visible.has(hotel.id));
        placeHotelPrices();
      }

      function clusterHotelPrices(map, hotels) {
        const groups = [];
        for (const hotel of hotels) {
          const point = map.project(hotel.coordinates);
          const group = groups.find(group => {
            const minDistance = group.hotels.length > 1 ? 90 : 76;
            return Math.abs(point.x - group.point.x) < minDistance && Math.abs(point.y - group.point.y) < 34;
          });
          if (group) group.hotels.push(hotel);
          else groups.push({point, hotels:[hotel]});
        }
        return groups;
      }

      function placeHotelPrices() {
        if (!hotelMap) return;
        const {map, hotels} = hotelMap;
        hotelMap.markers.forEach(({marker}) => marker.remove());
        hotelMap.markers = clusterHotelPrices(map, hotels).map(({hotels}) => {
          const [first] = hotels;
          const isCluster = hotels.length > 1;
          const zoom = () => {
            const bounds = L.latLngBounds(hotels.map(hotel => hotel.coordinates));
            const zoomTo = map.getBoundsZoom(bounds, false, L.point(76,80));
            map.setView(bounds.getCenter(), Math.min(map.getMaxZoom(), Math.max(zoomTo, map.getZoom() + 1)));
          };
          const price = Math.min(...hotels.map(getHotelTotal));
          const over = price > getHotelLimitTotal();
          const selected = !isCluster && state.hotelId === first.id;
          const coordinates = isCluster ? L.latLngBounds(hotels.map(hotel => hotel.coordinates)).getCenter() : first.coordinates;
          const marker = L.marker(coordinates, {
            icon: L.divIcon({
              className:`hotel-map-pin${isCluster ? ' hotel-map-cluster' : ''}`,
              html:`<span class="map-price ${over ? 'over' : 'in'}${selected ? ' selected' : ''}">${isCluster ? `<span class="map-cluster-count" aria-hidden="true">${hotels.length}</span>от ` : ''}${fmt(price)}</span>`,
              iconSize:isCluster ? [114,32] : [76,32], iconAnchor:isCluster ? [57,32] : [38,32], tooltipAnchor:[0,-32]
            })
          }).addTo(map);
          const element = marker.getElement();
          element.setAttribute('aria-label', isCluster ? `${hotels.length} ${hotels.length <= 4 ? 'отеля' : 'отелей'}, от ${fmt(price)}` : `${hotelName(first)}, ${fmt(price)}`);
          element.classList.toggle('inspected', !isCluster && state.hotelInspectId === first.id);
          marker.on('click', isCluster ? zoom : () => inspectHotel(first.id, true));
          if (!isCluster) {
            marker.bindTooltip(esc(hotelName(first)), {direction:'top', className:'hotel-map-tooltip'});
            marker.on('mouseover', () => highlightHotel(first.id));
            marker.on('mouseout', () => highlightHotel(null));
          }
          return {hotels, marker};
        });
        highlightHotel(hotelHoverId);
      }

      function renderStepContinuation() {
        const onFlights = state.step === 2;
        const ready = onFlights ? getOutFlight() && getRetFlight() : getHotel();
        const action = onFlights ? 'go-step-3' : 'go-step-5';
        const key = onFlights ? [state.outFlightId, state.retFlightId].join(':') : state.hotelId;
        return `
          ${ready ? `<div class="trip-continuation" data-avatar-mood="${onFlights ? 'neutral' : 'happy'}" data-assistant-key="${esc(action + ':' + (key || ''))}">
            <span class="trip-avatar" aria-hidden="true"></span>
            <div class="trip-assistant">
              <p class="trip-assistant-message" role="status">${onFlights ? 'Билеты выбраны. Можете их проверить и перейти к отелям' : 'Отель выбран. Можно проверить поездку.'}</p>
              <button type="button" class="btn-primary" data-action="${action}">
                ${onFlights ? 'Перейти к отелям' : 'Перейти к сводке'}
              </button>
            </div>
          </div>` : ''}
          ${editingTrip ? '<div class="trip-edit-cancel"><button type="button" class="btn-secondary" data-action="cancel-trip-edit">Отменить редактирование</button></div>' : ''}
        `;
      }

      const approvalAvatars = new Map();

      function syncTripAvatar(app) {
        const panel = app.querySelector('.trip-continuation');
        if (state.step === 5 && panel) {
          const slot = app.querySelector('#review-assistant-slot');
          const destination = app.querySelector(panel.dataset.assistantKey === 'review-reason'
            ? '#review-reason-assistant' : '#review-total-assistant');
          if (destination && slot.parentElement !== destination) destination.append(slot);
        }
        const atTotal = state.step === 5 && panel?.dataset.assistantKey !== 'review-reason';
        const target = state.step === 5 ? (atTotal ? '#review-grand-total' : '#review-reason-title')
          : state.step === 2 ? '.flight-route[data-active="true"] .flight-card.selected .flight-choose'
          : '.hotel-card.selected .hotel-choose';
        const anchor = panel && (app.querySelector(target) || app.querySelector('.journey-step-shell'));
        window.tripAssistant.sync(panel, anchor);

        for (const [element, mounted] of approvalAvatars) {
          if (element.isConnected) continue;
          mounted.unmount();
          approvalAvatars.delete(element);
        }
        for (const element of app.querySelectorAll('.extra-approval-avatar')) {
          if (!approvalAvatars.has(element) && window.mountTripAvatar) {
            approvalAvatars.set(element, window.mountTripAvatar(element, {sad: true}));
          }
        }
      }

      function renderApprovalHistory(previous, extraEntry = null) {
        const entries = previous.slice();
        if (extraEntry && !entries.some(entry => entry.sentAt === extraEntry.sentAt)) entries.push(extraEntry);
        if (!entries.length) return '';
        return `<details class="trip-history"><summary>${icon('trip-history',40)}
          <span class="trip-history-caption"><strong>История командировки</strong>
          <small>${extraEntry ? 'Последнее согласование ' + statusDate(extraEntry.acceptedAt) : 'Предыдущие действия и согласования'}</small></span>
          <span class="trip-history-chevron">${ICON.chevron}</span></summary>
          <div class="trip-history-body">${entries.reverse().map(entry => `<section>${renderApprovalRecord(entry, true)}</section>`).join('')}</div>
        </details>`;
      }

      function renderApprovalRecord(entry, history = false) {
        const row = (glyph, done, title, caption, extra = '') => {
          const text = `<span class="trip-status-text"><strong>${title}</strong><span>${caption}</span></span>`;
          if (history) return `<div class="trip-status-text"><strong>${title}</strong><span>${caption}</span>${extra}</div>`;
          const rowContent = `<span class="trip-status-icon${done ? ' done' : ''}">${icon(glyph,24)}</span>${text}`;
          if (!extra) return `<div class="trip-status-row">${rowContent}</div>`;
          return `<details class="trip-status-check-details" ${state.statusChecksOpen ? 'open' : ''}>
            <summary class="trip-status-row">${rowContent}<span class="trip-history-chevron">${ICON.chevron}</span></summary>
            ${extra}
          </details>`;
        };
        if (entry.directExchange) {
          return row('status-paid', true, history ? entry.directExchange.title : 'Замена оформлена без повторного согласования',
            esc(entry.submittedBy) + ' · ' + statusDate(entry.bookedAt));
        }
        const approved = entry.result === 'approved';
        const edited = entry.changes.length > 0;
        const nextWorkday = entry.reviewAt > entry.sentAt;
        const approvalTiming = approved
          ? statusDate(entry.acceptedAt)
          : nextWorkday ? 'В следующий рабочий день' : 'Занимает примерно 2 часа';
        const {flightOver, hotelOver} = entry.trip.overrun;
        const checks = [
          ...(edited ? ['Повторное согласование поездки'] : flightOver || hotelOver ? ['Согласование командировки'] : []),
          ...(flightOver ? ['Согласование превышения лимита на билеты'] : []),
          ...(hotelOver ? ['Согласование превышения лимита на проживание'] : [])
        ];
        const checkList = checks.length > 1
          ? `<ul class="trip-status-checks${approved ? ' done' : ''}">${checks.map(text => `<li>${approved ? ICON.check : '<i aria-hidden="true"></i>'}${text}</li>`).join('')}</ul>`
          : '';
        return `
          ${row('status-created', true, edited ? 'Изменения внесены в заявку' : 'Заявка создана', esc(entry.submittedBy) + ' · ' + statusDate(entry.sentAt))}
          ${entry.result === 'withdrawn' ? row('status-awaiting',false,'Заявка отозвана',esc(entry.submittedBy) + ' · ' + statusDate(entry.withdrawnAt)) : `
          ${row(approved ? 'status-approved' : 'status-awaiting', approved,
            approved ? (edited ? 'Изменения согласованы' : 'Поездка согласована') : (edited ? 'Ожидаем повторное согласование' : 'Ожидаем согласование'),
            esc(entry.manager) + ' · ' + approvalTiming,
            checkList)}
          ${row(approved ? 'status-paid' : 'status-booking', approved,
            approved ? (edited ? 'Бронирования обновлены' : 'Билеты и проживание оплачены') : (edited ? 'Обновление бронирований' : 'Бронирование и оплата'),
            approved ? 'Автоматически · ' + statusDate(entry.bookedAt) : 'Автоматически после согласования')}`}
        `;
      }

      function renderStep4() {
        const record = currentApproval;
        const completed = record.result === 'approved';
        const revised = record.changes.length > 0;
        const title = record.directExchange?.title || (revised
          ? completed ? 'Командировка обновлена' : 'Изменения отправлены на согласование'
          : completed ? 'Командировка оформлена' : 'Заявка отправлена на согласование');
        const subtitle = record.directExchange ? 'Бронирования и документы обновлены.'
          : completed ? 'Билеты и проживание оплачены,<br>все необходимые документы готовы к поездке.'
          : 'Как только ваша поездка будет согласована,<br>мы сами забронируем и оплатим билеты и проживание.';
        return `<div class="trip-status-screen">
          <div class="trip-status-intro">
            <div class="trip-continuation is-inline status-assistant" data-assistant-key="status-${completed ? 'approved' : 'pending'}" data-avatar-mood="${completed ? 'approved' : 'pending'}">
              <span class="trip-avatar" aria-hidden="true"></span>
            </div>
            <h1 id="trip-status-title" aria-live="polite">${title}</h1>
            <p>${subtitle}</p>
          </div>
          <section class="trip-status-card" aria-labelledby="trip-status-title">
            ${renderApprovalHistory(approvalHistory, !completed ? approvedTrip : null)}
            ${renderApprovalRecord(record)}
            ${completed ? `<div class="trip-edit-actions">${canEditApprovedTrip(record)
              ? '<button type="button" class="btn-secondary" data-action="edit-approved-trip">Внести изменения</button>' : ''}
              <button type="button" class="btn-primary" data-action="help" data-id="documents">Перейти к документам</button></div>`
              : record.ownerId === employee.id ? `<button type="button" class="btn-secondary" data-action="back-to-edit">${revised ? 'Отозвать изменения' : 'Отозвать заявку и внести изменения'}</button>` : ''}
          </section>
          <details class="trip-status-details" ${state.statusDetailsOpen ? 'open' : ''}>
            <summary>Подробности командировки <span class="trip-history-chevron">${icon('chevron',16)}</span></summary>
            <div class="trip-status-details-body">${renderReviewBookings(false, record.changes, approvalHistory.findLast(entry => entry.result === 'approved' && entry.sentAt < record.sentAt)?.trip)}
            ${record.trip.reason ? `<p><strong>Причина превышения лимита</strong><br>${esc(record.trip.reason)}</p>` : ''}</div>
          </details>

        </div>`;
      }

      document.addEventListener('toggle', event => {
        if (!event.target.isConnected) return;
        if (event.target.matches?.('.trip-status-details')) {
          state.statusDetailsOpen = event.target.open;
          if (event.target.open) requestAnimationFrame(updateReviewChangeLabels);
        }
        if (event.target.matches?.('.trip-status-check-details')) state.statusChecksOpen = event.target.open;
      }, true);

      let timePicker = null;
      const wheelRow = 36;
      const wheelAngle = Math.PI / 9;
      const wheelRadius = wheelRow / 2 / Math.tan(wheelAngle / 2);
      const twoDigits = value => String(value).padStart(2, '0');

      function connectTimeWheel(element, initial, count) {
        const rows = Array.from(element.querySelectorAll('span'));
        const wrap = value => (value % count + count) % count;
        let position = initial;
        let destination = initial;
        let frame;
        let wheelTimer;
        let drag;

        function paint(value) {
          position = value;
          const center = Math.round(position);
          const selected = wrap(center);
          element.setAttribute('aria-valuenow', selected);
          element.setAttribute('aria-valuetext', twoDigits(selected));
          rows.forEach((row, index) => {
            const offset = center + index - 3 - position;
            const angle = offset * wheelAngle;
            const scale = .8 + .2 * Math.cos(angle);
            row.textContent = twoDigits(wrap(center + index - 3));
            row.style.transform = `translateY(${Math.sin(angle) * wheelRadius}px) scale(${scale})`;
            row.style.opacity = Math.max(0, 1 - Math.abs(offset) * .29);
          });
        }

        function cancelMotion() {
          cancelAnimationFrame(frame);
          clearTimeout(wheelTimer);
        }

        function snap(target, velocity = 0) {
          cancelMotion();
          destination = target;
          const from = position;
          if (motionPreference.matches || Math.abs(target - from) < .001) {
            paint(target);
            return;
          }

          const started = performance.now();
          const displacement = from - target;
          const isFlick = velocity !== 0;
          function tick(now) {
            const elapsed = (now - started) / 1000;
            // The flick uses the reference's 140 stiffness and 24 damping.
            const delta = isFlick
              ? (displacement + (velocity + 10 * displacement) * (1 - Math.exp(-4 * elapsed)) / 4) * Math.exp(-10 * elapsed)
              : displacement * Math.exp(-14 * elapsed) * (Math.cos(13 * elapsed) + 14 / 13 * Math.sin(13 * elapsed));
            if (elapsed >= (isFlick ? 1.2 : .4) || (isFlick && elapsed > .35 && Math.abs(delta) < .005)) {
              paint(target);
              return;
            }
            paint(target + delta);
            frame = requestAnimationFrame(tick);
          }
          frame = requestAnimationFrame(tick);
        }

        element.addEventListener('wheel', event => {
          event.preventDefault();
          cancelMotion();
          const units = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? element.clientHeight : 1;
          paint(position + event.deltaY * units * .4 / wheelRow);
          destination = Math.round(position);
          wheelTimer = setTimeout(() => snap(Math.round(position)), 120);
        }, {passive:false});

        element.addEventListener('keydown', event => {
          const shifts = {ArrowUp:1, ArrowDown:-1, PageUp:5, PageDown:-5};
          if (Object.hasOwn(shifts, event.key)) {
            event.preventDefault();
            snap(destination + shifts[event.key]);
          } else if (event.key === 'Home' || event.key === 'End') {
            event.preventDefault();
            snap(destination - wrap(destination) + (event.key === 'End' ? count - 1 : 0));
          }
        });

        element.addEventListener('pointerdown', event => {
          if (!event.isPrimary || event.button !== 0) return;
          cancelMotion();
          element.setPointerCapture(event.pointerId);
          drag = {id:event.pointerId, y:event.clientY, initial:position, samples:[[event.timeStamp, position]]};
        });

        element.addEventListener('pointermove', event => {
          if (!drag || drag.id !== event.pointerId) return;
          const distance = event.clientY - drag.y;
          if (!drag.moving && Math.abs(distance) < 4) return;
          drag.moving = true;
          paint(drag.initial - distance / wheelRow);
          drag.samples.push([event.timeStamp, position]);
          while (drag.samples.length > 2 && event.timeStamp - drag.samples[0][0] > 80) drag.samples.shift();
        });

        function release(event) {
          if (!drag || drag.id !== event.pointerId) return;
          const {moving, samples} = drag;
          drag = null;
          if (event.type === 'pointercancel') {
            snap(Math.round(position));
            return;
          }
          if (!moving) {
            const bounds = element.getBoundingClientRect();
            const ratio = (event.clientY - bounds.top - bounds.height / 2) / wheelRadius;
            const offset = Math.asin(Math.max(-1, Math.min(1, ratio))) / wheelAngle;
            snap(Math.round(position) + Math.round(offset));
            return;
          }
          const [start, first] = samples[0];
          const [end, last] = samples.at(-1);
          const velocity = end > start && event.timeStamp - end <= 80 ? (last - first) * 1000 / (end - start) : 0;
          if (Math.abs(velocity) < 2 || motionPreference.matches) snap(Math.round(position));
          else snap(Math.round(position + velocity * .32), velocity);
        }
        element.addEventListener('pointerup', release);
        element.addEventListener('pointercancel', release);
        paint(initial);
        return {value:() => wrap(drag ? Math.round(position) : destination), cancel:cancelMotion};
      }

      function closeTimePicker(restoreFocus = false) {
        if (!timePicker) return;
        const {element, anchor, dispose} = timePicker;
        timePicker = null;
        dispose();
        element.remove();
        anchor.setAttribute('aria-expanded', 'false');
        anchor.removeAttribute('aria-controls');
        anchor.classList.remove('open');
        if (restoreFocus) anchor.focus({preventScroll:true});
      }

      function openTimePicker(anchor) {
        if (!anchor) return;
        const element = document.createElement('section');
        element.id = 'meeting-time-picker';
        element.className = 'popover time-picker';
        element.dataset.popover = 'true';
        element.setAttribute('role', 'dialog');
        element.setAttribute('aria-label', 'Время встречи');
        const column = (name, max) => `<div class="wheel-column subtitle" tabindex="0" role="spinbutton" aria-label="${name}" aria-valuemin="0" aria-valuemax="${max}">${'<span aria-hidden="true"></span>'.repeat(7)}</div>`;
        element.innerHTML = `
          <div class="time-wheels">${column('Часы',23)}<span class="wheel-separator subtitle" aria-hidden="true">:</span>${column('Минуты',59)}</div>
          <div class="time-actions">
            <button type="button" class="btn-secondary" data-time-clear>Не важно</button>
            <button type="button" class="btn-primary" data-time-save>Готово</button>
          </div>`;
        document.body.append(element);
        const [hours, mins] = element.querySelectorAll('.wheel-column');
        const initial = getMeeting().minutes ?? 600;
        const hourWheel = connectTimeWheel(hours, Math.floor(initial / 60), 24);
        const minuteWheel = connectTimeWheel(mins, initial % 60, 60);
        const context = anchor.dataset.timeAnchor;
        anchor.setAttribute('aria-controls', element.id);
        anchor.setAttribute('aria-expanded', 'true');
        anchor.classList.add('open');

        function position() {
          if (!anchor.isConnected) {
            closeTimePicker();
            return;
          }
          const bounds = anchor.getBoundingClientRect();
          const maxLeft = document.documentElement.clientWidth - element.offsetWidth - 8;
          element.style.left = Math.max(8, Math.min(maxLeft, bounds.right - element.offsetWidth)) + 'px';
          const below = window.innerHeight - bounds.bottom - 8;
          const top = below >= element.offsetHeight ? bounds.bottom + 8 : bounds.top - element.offsetHeight - 8;
          element.style.top = Math.max(8, Math.min(window.innerHeight - element.offsetHeight - 8, top)) + 'px';
        }

        function commit(value) {
          closeTimePicker();
          state.meetingId = value;
          render();
          document.querySelector(`[data-time-anchor="${context}"]`)?.focus({preventScroll:true});
        }

        element.querySelector('[data-time-clear]').addEventListener('click', () => commit('any'));
        element.querySelector('[data-time-save]').addEventListener('click', () => commit(`${twoDigits(hourWheel.value())}:${twoDigits(minuteWheel.value())}`));
        window.addEventListener('resize', position);
        window.addEventListener('scroll', position, true);
        timePicker = {element, anchor, dispose() {
          hourWheel.cancel();
          minuteWheel.cancel();
          window.removeEventListener('resize', position);
          window.removeEventListener('scroll', position, true);
        }};
        position();
        hours.focus({preventScroll:true});
      }

      let journeyPosition = 0;
      let stopJourneyProgress = () => {};
      let setJourneyTarget = null;

      function animateJourneyProgress(app) {
        const layer = app.querySelector('[data-journey-progress]');
        if (!layer) return;

        let target = Number(layer.dataset.journeyProgress);
        setJourneyTarget = next => { target = next; };
        const canvas = layer.querySelector('.journey-progress-canvas');
        const context = canvas.getContext('2d', {alpha:true});
        const W = 900;
        const H = 80;
        canvas.width = W;
        canvas.height = H;
        const image = context.createImageData(W, H);
        const pixels = image.data;
        // RGB stays the reference blue; alpha alone shapes the moving edge.
        for (let i = 0; i < pixels.length; i += 4) {
          const x = (i / 4) % W;
          pixels[i] = 38;
          pixels[i + 1] = 94 + Math.round(18 * x / W);
          pixels[i + 2] = 235;
        }
        let reducedMotion = motionPreference.matches;
        const start = journeyPosition;
        let current = reducedMotion ? target : start;
        let frame;
        let width = 0;
        const glyphs = [...app.querySelectorAll('.step-glyph')];
        let samples = [];

        function draw(now) {
          // Use the supplied low-pass interpolation so stage changes glide into place.
          const delta = Math.min(50, Math.max(0, now - (draw.lastNow || now)));
          draw.lastNow = now;
          if (reducedMotion) current = target;
          else current += (target - current) * (1 - Math.exp(-delta / 160));
          if (Math.abs(target - current) < .001) current = target;
          journeyPosition = current;

          const t = reducedMotion ? 0 : now * 0.00080;
          const visiblePosition = Math.min(current, 3);
          const limit = Math.max(0, visiblePosition) * W / 3;
          const completion = Math.max(0, Math.min(1, (visiblePosition - 2.84) / .16));
          const fullFill = completion * completion * (3 - 2 * completion);
          const tailAlpha = Math.round(fullFill * 255);
          for (let y = 0; y < H; y++) {
            const v = y / H;
            const edge = limit - 14
              - 15 * (0.5 + 0.5 * Math.sin(t + v * 3))
              - 8 * (0.5 + 0.5 * Math.cos(t * 0.71 - v * 4));
            const spread = 95 + 18 * Math.sin(t * 0.83 + v * 3);
            let x = 0;
            for (; x < W && x < edge - spread; x++) pixels[(y * W + x) * 4 + 3] = 255;
            for (; x < W && x < edge; x++) {
              const q = Math.max(0, Math.min(1, (edge - x) / spread));
              const alpha = q * q * (3 - 2 * q);
              pixels[(y * W + x) * 4 + 3] = Math.round((alpha * (1 - fullFill) + fullFill) * 255);
            }
            for (; x < W; x++) pixels[(y * W + x) * 4 + 3] = tailAlpha;
          }
          context.putImageData(image, 0, 0);
          glyphs.forEach((glyph, index) => {
            glyph.classList.toggle('on-fill', pixels[samples[index]] >= 155);
          });
          layer.style.setProperty('--journey-stop', `${width * visiblePosition / 3}px`);
        }

        function tick(now) {
          draw(now);
          frame = requestAnimationFrame(tick);
        }

        function resize() {
          width = layer.clientWidth;
          const left = layer.getBoundingClientRect().left;
          samples = glyphs.map(glyph => {
            const box = glyph.getBoundingClientRect();
            const x = Math.round((box.left + box.width / 2 - left) * W / Math.max(1,width));
            return (Math.floor(H / 2) * W + Math.max(0, Math.min(W - 1, x))) * 4 + 3;
          });
          draw(performance.now());
        }

        const observer = new ResizeObserver(resize);
        observer.observe(layer);
        function updateMotion() {
          cancelAnimationFrame(frame);
          reducedMotion = motionPreference.matches;
          if (motionPreference.matches) current = target;
          draw(performance.now());
          if (!motionPreference.matches) frame = requestAnimationFrame(tick);
        }

        resize();
        updateMotion();
        motionPreference.addEventListener('change', updateMotion);
        stopJourneyProgress = () => {
          cancelAnimationFrame(frame);
          observer.disconnect();
          motionPreference.removeEventListener('change', updateMotion);
        };
      }

      const previousProgress = new Map();
      let previousScreen = null;
      function animateProgress() {
        document.querySelectorAll('[data-speed]').forEach(el => {
          const key = el.dataset.speed;
          const to = el.style.getPropertyValue('--progress');
          const from = previousProgress.get(key) || '0%';
          previousProgress.set(key,to);
          if (to !== from && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
            el.animate([{width:from},{width:to}],{duration:900,easing:'cubic-bezier(.16,1,.3,1)'});
          }
        });
      }

      function startHero() {
        const element = document.querySelector('.hero-morph');
        if (!element) return;
        const cadence = 3700;
        const currentIndex = () => Math.floor((performance.now() - heroStart) / cadence);
        const phrase = index => 'Собираемся ' + HERO_PHRASES[index % HERO_PHRASES.length];
        const start = motionPreference.matches ? 0 : currentIndex();
        element.textContent = phrase(start);

        let morph;
        let timer;
        let index = start;
        const show = text => morph ? morph.update(text) : (element.textContent = text);
        const update = () => {
          const next = motionPreference.matches ? 0 : currentIndex();
          if (next !== index) show(phrase(index = next));
        };
        morphLibrary.then(library => {
          if (!library || !element.isConnected) return;
          morph = new library.TextMorph({element, locale:'ru', duration:720, ease:'cubic-bezier(.22,1,.36,1)'});
          morph.update(phrase(index));
        });
        const queue = () => {
          update();
          timer = setTimeout(queue, cadence - (performance.now() - heroStart) % cadence + 16);
        };
        queue();
        stopHero = () => {
          clearTimeout(timer);
          morph?.destroy();
        };
      }

      let chromeFrame = 0;

      function updateSelectionChrome() {
        const hero = document.querySelector('.selection-hero');
        if (!hero) return;
        const workspace = hero.closest('.selection-workspace');
        const narrow = matchMedia('(max-width:820px)').matches;
        const gap = narrow ? 8 : 24;
        const progress = Math.max(0, Math.min(1, (scrollY - 10) / 118));
        const blend = motionPreference.matches ? Number(progress > .55) : progress * progress * (3 - 2 * progress);
        const interpolate = (from,to) => from + (to - from) * blend;
        workspace.style.setProperty('--compact-progress', blend);
        const box = hero.getBoundingClientRect();
        const panelWidth = Math.min(box.width, 1190);
        const panelInset = (box.width - panelWidth) / 2;
        const padding = narrow ? 12 : 24;
        const totalWidth = hero.querySelector('.trip-heading-total')?.getBoundingClientRect().width || 0;
        const compactGap = narrow ? 10 : 24;
        const totalSpace = totalWidth ? totalWidth + compactGap : 0;
        const innerWidth = panelWidth - 2 * padding;
        const meta = hero.querySelector('.trip-meta');
        const routeText = meta.querySelector('.trip-meta-route');
        const metaWidth = [...meta.children].reduce((width, item) => width + item.getBoundingClientRect().width, 0)
          + 2 * parseFloat(getComputedStyle(meta).columnGap)
          + Math.max(0, routeText.scrollWidth - routeText.clientWidth);
        const compactHeading = narrow ? innerWidth - totalSpace
          : Math.min(Math.max(310, metaWidth + 2), (innerWidth - totalSpace - compactGap) * .49);
        const compactBarX = panelInset + padding + (narrow ? 0 : compactHeading + compactGap);
        const compactBarRight = box.width - panelInset - padding - (narrow ? 0 : totalSpace);
        const barLeft = interpolate(0,compactBarX);
        const barRight = interpolate(box.width,compactBarRight);
        const fullBarY = narrow ? 97 : state.step === 2 ? 105 : 121;
        const compactBarY = narrow ? 72 : padding;
        const compactBarHeight = narrow ? 50 : 61;
        const compactHeight = compactBarY + compactBarHeight + padding;
        const compactTop = gap;
        const controlsTop = compactTop + compactHeight + gap;
        const set = (name,value) => workspace.style.setProperty('--' + name, value + 'px');

        hero.toggleAttribute('data-compact', blend === 1);
        workspace.dataset.controlsTop = controlsTop;
        set('selection-controls-top', controlsTop);
        set('hero-reserved-height', fullBarY + 64);
        set('selection-hero-top', compactTop);
        set('hero-frame-inset', interpolate(0,panelInset));
        set('hero-frame-height', interpolate(fullBarY + 64,compactHeight));
        set('hero-heading-left', interpolate(0,panelInset + padding));
        set('hero-heading-top', interpolate(0,padding));
        set('hero-heading-width', interpolate(box.width - totalSpace,compactHeading));
        set('hero-total-right', interpolate(0,panelInset + padding));
        set('hero-total-top', interpolate(6,narrow ? 10 : padding + 1));
        set('hero-bar-left', barLeft);
        set('hero-bar-top', interpolate(fullBarY,compactBarY));
        set('hero-bar-width', Math.max(0, barRight - barLeft));
        set('hero-bar-height', interpolate(64,compactBarHeight));
        const controls = workspace.querySelector('.flight-direction-dock, .hotel-search-tools');
        set('flight-timeline-top', controlsTop + (controls?.offsetHeight || 0) + 4);
        const mapShell = workspace.querySelector('.has-map .map-shell');
        if (mapShell) updateHotelMapFrame(mapShell);
      }

      function queueSelectionChrome() {
        if (chromeFrame) return;
        chromeFrame = requestAnimationFrame(() => {
          chromeFrame = 0;
          updateSelectionChrome();
        });
      }
      window.addEventListener('scroll', queueSelectionChrome, {passive:true});
      window.addEventListener('resize', queueSelectionChrome);
      motionPreference.addEventListener('change', queueSelectionChrome);

      function navigateJourneyStep(next) {
        const dockOnSelection = editingTrip && next !== state.step && (next === 1 || next === 2 || next === 3);
        if (dockOnSelection) visitedEditSections = true;
        const hasAssistant = window.tripAssistant.capture();
        if (hasAssistant || next === 5) window.scrollTo({top: 0, behavior: 'instant'});
        if (next === 3) enterStep3();
        else {
          state.step = next;
          state.openPopover = null;
          state.infoTip = null;
        }
        render();
        if (dockOnSelection) window.tripAssistant.dock();
        if (!hasAssistant && next !== 5) {
          window.scrollTo({top: 0, behavior: motionPreference.matches ? 'instant' : 'smooth'});
        }
      }

      function render() {
        window.tripAssistant.capture();
        if (state.step !== 5) {
          clearTimeout(reviewReasonTimer);
          reviewReasonPending = false;
        }
        setJourneyTarget = null;
        stopJourneyProgress();
        stopJourneyProgress = () => {};
        closeTimePicker();
        stopHero();
        stopHero = () => {};
        const active = document.activeElement;
        const focusAttributes = active?.dataset?.action && Object.entries(active.dataset);
        const restoreFocus = () => {
          if (!focusAttributes || document.activeElement !== document.body) return;
          const focusable = Array.from(document.querySelectorAll('[data-action]:not(:disabled)'));
          const match = focusable.find(element => element.classList[0] === active.classList[0] &&
            focusAttributes.every(([name, value]) => element.dataset[name] === value));
          match?.focus({preventScroll: true});
        };
        const app = document.getElementById('app');

        if (state.step === 1) {
          journeyPosition = 0;
          previousProgress.clear();
          previousScreen = null;
          app.innerHTML = (editingTrip
            ? '<div class="edit-home-return"><button type="button" class="text-action" data-action="cancel-trip-edit">Отменить редактирование</button></div>'
            : '') + renderStep1();
          syncTripAvatar(app);
          updateHotelMap(app);
          startHero();
          bindInputs();
          restoreFocus();
          return;
        }

        if (state.step === 4) {
          const currentChecks = app.querySelector('.trip-status-check-details');
          if (currentChecks) state.statusChecksOpen = currentChecks.open;
          app.innerHTML = renderStep4();
          syncTripAvatar(app);
          updateHotelMap(app);
          return;
        }

        const screen = String(state.step);
        const entering = previousScreen !== screen;
        previousScreen = screen;
        const workspaceHTML = state.step === 2 ? renderStep2() : state.step === 3 ? renderStep3() : renderReview();
        app.innerHTML = `
          <div class="workspace-grid ${state.step === 5 ? 'review-workspace' : 'selection-workspace'} ${state.step === 3 ? 'hotels-workspace' : ''}">
            <div class="main-col">
              ${renderStepsBar()}
              <div class="workspace-content ${entering ? 'entering' : ''}">${workspaceHTML}</div>
              ${state.step === 5 ? '' : renderStepContinuation()}
            </div>
          </div>
        `;

        syncTripAvatar(app);
        if (state.step === 5) updateReviewChangeLabels();
        animateJourneyProgress(app);
        updateSelectionChrome();
        updateHotelMap(app);
        animateProgress();
        bindInputs();
        restoreFocus();
      }

      function bindInputs() {
        const destInput = document.getElementById('dest-search-input');
        if (destInput) {
          destInput.dataset.initialFocus = '';
          const revealFocus = () => destInput.removeAttribute('data-initial-focus');
          destInput.addEventListener('pointerdown', revealFocus, {once:true});
          destInput.addEventListener('blur', revealFocus, {once:true});
          destInput.focus({preventScroll:true});
          destInput.setSelectionRange(destInput.value.length, destInput.value.length);
          destInput.addEventListener('input', function (e) {
            state.destSearch = e.target.value;
            const box = document.getElementById('dest-list-box');
            if (box) box.innerHTML = renderDestItems();
          });
        }

        const goalInput = document.getElementById('goal-input');
        if (goalInput) {
          goalInput.addEventListener('input', function (e) {
            state.goal = e.target.value;
            const chips = document.querySelectorAll('#goal-chips .chip');
            chips.forEach((btn, idx) => {
              btn.classList.toggle('active', state.goal === GOAL_CHIPS[idx]);
            });
          });
        }

        const reasonArea = document.getElementById('reason-textarea');
        if (reasonArea) {
          reasonArea.addEventListener('input', function (e) {
            state.reason = e.target.value;
            if (state.reason.trim() && state.reasonError) {
              state.reasonError = false;
              reasonArea.classList.remove('error');
              reasonArea.setAttribute('aria-invalid', 'false');
            }
            const chips = document.querySelectorAll('#reason-chips .overrun-chip');
            chips.forEach(btn => {
              const active = state.reason === btn.dataset.reason;
              btn.classList.toggle('active', active);
              btn.setAttribute('aria-pressed', String(active));
            });
            scheduleReviewApproval(850);
          });
        }
      }

      function renderedNodeKey(node) {
        if (node.nodeType === Node.TEXT_NODE) return '#text';
        const variant = node.id || node.dataset.hoverFlight || (node.matches('.journey-segment') ? node.classList[1] :
          node.matches('img') ? node.getAttribute('src') : node.classList[0]);
        return node.localName + ':' + (variant || '');
      }

      function updateRenderedChildren(current, next) {
        const buckets = new Map();
        for (const child of current.childNodes) {
          const key = renderedNodeKey(child);
          if (!buckets.has(key)) buckets.set(key, []);
          buckets.get(key).push(child);
        }
        const matches = [...next.childNodes].map(incoming => [
          buckets.get(renderedNodeKey(incoming))?.shift(), incoming
        ]);
        for (const unused of buckets.values()) {
          unused.forEach(node => node.remove());
        }

        let cursor = current.firstChild;
        for (const [existing, incoming] of matches) {
          const child = existing || incoming;
          if (child !== cursor) current.insertBefore(child, cursor);
          cursor = child.nextSibling;
          if (!existing) continue;
          if (child.nodeType === Node.TEXT_NODE) {
            if (child.data !== incoming.data) child.data = incoming.data;
            continue;
          }
          if (child.matches('.journey-progress,.extra-approval-avatar')) continue;
          for (const {name} of Array.from(child.attributes)) {
            if (!incoming.hasAttribute(name)) child.removeAttribute(name);
          }
          for (const {name, value} of incoming.attributes) {
            if (name === 'aria-expanded' && child === timePicker?.anchor) continue;
            if (name === 'class' && child.matches('.step-glyph.on-fill') && child.className === value + ' on-fill') continue;
            if (child.getAttribute(name) !== value) child.setAttribute(name, value);
          }
          updateRenderedChildren(child, incoming);
        }
      }

      function refreshFlightScreen() {
        const app = document.getElementById('app');
        const module = app.querySelector('.flight-module');
        if (!module) return;

        clearDirectionPreview();
        const continuation = app.querySelector('.trip-continuation');
        window.tripAssistant.capture();
        continuation?.remove();
        const template = document.createElement('template');
        template.innerHTML = renderStepsBar() + renderStep2() + renderStepContinuation();
        const nextModule = template.content.querySelector('.flight-module');
        module.dataset.activeRoute = state.flightTab;
        updateRenderedChildren(module, nextModule);
        for (const selector of ['.trip-heading', '.journey-step-shell', '.selection-hero-total']) {
          updateRenderedChildren(app.querySelector(selector), template.content.querySelector(selector));
        }
        const progress = template.content.querySelector('[data-journey-progress]').dataset.journeyProgress;
        app.querySelector('[data-journey-progress]').dataset.journeyProgress = progress;
        setJourneyTarget?.(Number(progress));
        updateSelectionChrome();

        const next = template.content.querySelector('.trip-continuation');
        if (next) app.querySelector('.main-col').append(next);
        syncTripAvatar(app);
      }

      function activateFlightRoute(tab, focus = false) {
        if (state.flightTab === tab) return;
        closeTimePicker();
        state.timelineCollapsed[state.flightTab] = true;
        state.timelineCollapsed[tab] = true;
        state.flightTab = tab;
        state.hoverFlightId = null;
        if (focus) document.querySelector(`.dir-tab[data-tab="${tab}"]`)?.focus({preventScroll:true});
        refreshFlightScreen();
        if (!motionPreference.matches) {
          const header = document.querySelector('#timeline-card-' + tab);
          header?.querySelectorAll('.tl-meeting-tag, .tl-hotel-switch').forEach(control => {
            control.animate(
              [{opacity:0, scale:.96}, {opacity:1, scale:1}],
              {delay:330, duration:150, easing:'cubic-bezier(.2,.75,.2,1)', fill:'backwards'}
            );
          });
        }
        if (editingTrip) window.tripAssistant.dock();
        const behavior = motionPreference.matches ? 'instant' : 'smooth';
        if (matchMedia('(max-width:700px)').matches) {
          document.getElementById('flight-route-' + tab)?.scrollIntoView({block:'start', behavior});
        } else if (tab === 'ret') {
          const module = document.querySelector('.flight-module');
          const top = module?.getBoundingClientRect().top;
          const offset = Number(module?.closest('.selection-workspace').dataset.controlsTop) || 24;
          if (top < offset) window.scrollTo({top:Math.max(0,scrollY + top - offset), behavior});
        }
      }

      function previewFlight(card) {
        const route = card?.closest('[data-flight-route]');
        const nextId = route?.dataset.flightRoute === state.flightTab ? card.dataset.hoverFlight : null;
        if (state.step !== 2 || nextId === state.hoverFlightId) return;
        state.hoverFlightId = nextId;
        const container = document.getElementById('timeline-card-' + state.flightTab);
        if (!container) return;
        const previous = container.querySelector('.seg-flight')?.getBoundingClientRect().left;
        const template = document.createElement('template');
        template.innerHTML = buildTimelineHTML(state.flightTab);
        updateRenderedChildren(container, template.content);

        const segment = container.querySelector('.seg-flight');
        if (!segment || previous === undefined || motionPreference.matches) return;
        const time = segment.querySelector('.seg-flight-time');
        segment.getAnimations().forEach(animation => animation.cancel());
        time.getAnimations().forEach(animation => animation.cancel());
        const distance = previous - segment.getBoundingClientRect().left;
        const timing = {duration:320, easing:'cubic-bezier(.2,.75,.2,1)'};
        if (distance) segment.animate([{transform:`translateX(${distance}px)`},{transform:'none'}], timing);
        time.animate([{opacity:.65},{opacity:1}], timing);
      }

      const directionHover = matchMedia('(hover: hover) and (min-width: 701px)');
      let directionPreview;

      function clearDirectionPreview() {
        if (!directionPreview) return;
        const {tab, frame} = directionPreview;
        cancelAnimationFrame(frame);
        tab.classList.remove('is-following-pointer');
        tab.style.removeProperty('translate');
        directionPreview = null;
      }

      function moveDirectionPreview(now) {
        const preview = directionPreview;
        const {tab} = preview;
        preview.frame = 0;
        const tabs = tab.parentElement.getBoundingClientRect();
        const width = tab.offsetWidth;
        const height = tab.offsetHeight;
        const left = Math.min(Math.max(12, preview.pointerX - width / 2), document.documentElement.clientWidth - width - 12);
        const top = Math.min(Math.max(12, preview.pointerY - height / 2), innerHeight - height - 12);
        const targetX = left - tabs.left - tab.offsetLeft;
        const targetY = top - tabs.top - tab.offsetTop;
        const elapsed = preview.lastFrame ? Math.min(now - preview.lastFrame, 32) : 1000 / 60;
        const weight = 1 - Math.exp(-elapsed / 36);
        preview.lastFrame = now;
        preview.x += (targetX - preview.x) * weight;
        preview.y += (targetY - preview.y) * weight;
        if (Math.hypot(targetX - preview.x, targetY - preview.y) <= 0.5) {
          preview.x = targetX;
          preview.y = targetY;
          preview.lastFrame = 0;
        } else {
          preview.frame = requestAnimationFrame(moveDirectionPreview);
        }
        tab.style.translate = `${preview.x}px ${preview.y}px`;
      }

      function updateDirectionPreview(event) {
        const route = event.target.closest('.flight-route[data-active="false"]');
        if (!route || event.pointerType !== 'mouse' || !directionHover.matches || motionPreference.matches) {
          clearDirectionPreview();
          return;
        }
        if (directionPreview?.route !== route) {
          clearDirectionPreview();
          const tab = route.closest('.flight-module').querySelector(`.dir-tab[data-tab="${route.dataset.flightRoute}"]`);
          const [x = 0, y = 0] = getComputedStyle(tab).translate.split(' ').map(value => parseFloat(value) || 0);
          tab.classList.add('is-following-pointer');
          tab.style.translate = `${x}px ${y}px`;
          directionPreview = {route, tab, x, y, frame: 0, lastFrame: 0};
        }
        directionPreview.pointerX = event.clientX;
        directionPreview.pointerY = event.clientY;
        if (!directionPreview.frame) directionPreview.frame = requestAnimationFrame(moveDirectionPreview);
      }

      window.addEventListener('scroll', clearDirectionPreview, {passive:true});
      directionHover.addEventListener('change', clearDirectionPreview);
      motionPreference.addEventListener('change', clearDirectionPreview);

      document.addEventListener('pointermove', e => {
        updateDirectionPreview(e);
        if (e.target.closest('.journey-step-shell')) previewFlight(null);
        const flight = e.target.closest('[data-hover-flight]');
        if (e.pointerType !== 'touch' && flight) previewFlight(flight);
      });
      document.addEventListener('focusin', e => {
        if (e.target.matches(':focus-visible')) previewFlight(e.target.closest('[data-hover-flight]'));
      });
      document.addEventListener('pointerout', e => {
        const inactiveRoute = e.target.closest('.flight-route[data-active="false"]');
        if (inactiveRoute && !inactiveRoute.contains(e.relatedTarget)) clearDirectionPreview();
        if (e.target.closest('[data-hover-flight]') && !e.relatedTarget?.closest?.('[data-hover-flight]')) {
          previewFlight(null);
        }
      });
      document.addEventListener('focusout', e => {
        if (e.target.closest('[data-hover-flight]') && !e.relatedTarget?.closest?.('[data-hover-flight]')) {
          previewFlight(document.querySelector('[data-hover-flight]:hover'));
        }
      });
      document.addEventListener('pointerleave', e => {
        if (e.target instanceof Element && e.target.matches('.flight-list')) previewFlight(null);
      }, true);

      document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && timePicker) {
          closeTimePicker(true);
          return;
        }
        if (e.key !== 'Escape' || (!state.openPopover && !state.infoTip)) return;
        const pop = state.openPopover;
        const tip = state.infoTip;
        state.openPopover = null;
        state.infoTip = null;
        render();
        document.querySelector(pop ? `[data-pop="${pop}"]` : `[data-tip="${tip}"]`)?.focus();
      });

      function clearTripSelections() {
        state.outFlightId = null;
        state.retFlightId = null;
        state.hoverFlightId = null;
        state.hotelId = null;
        state.hotelInspectId = null;
        state.hotelStop = false;
        state.hotelFilter = 'all';
        state.hotelMapCollapsed = false;
        state.extraFlights = {};
        state.showEarlierReturns = false;
        state.extraHotels = undefined;
        state.reason = '';
        state.reasonError = false;
      }

      document.addEventListener('click', function (e) {
        const editDialog = e.target;
        if (editDialog.matches?.('#help-dialog.trip-edit-dialog[open]')) {
          const bounds = editDialog.getBoundingClientRect();
          if (e.clientX < bounds.left || e.clientX > bounds.right || e.clientY < bounds.top || e.clientY > bounds.bottom) {
            editDialog.close();
            return;
          }
        }
        const history = e.target.closest('.trip-history, .trip-status-check-details');
        if (history) {
          if (history.open && !e.target.closest('summary, a, button') && !window.getSelection()?.toString()) {
            history.open = false;
          }
          return;
        }
        if (e.target.matches('.trip-status-card')) {
          for (const section of e.target.querySelectorAll(':is(.trip-history, .trip-status-check-details)[open]')) section.open = false;
        }
        const fromHomePopover = e.target.closest('.search-bar') ? homePopoverBounds() : null;
        if (timePicker && !timePicker.element.contains(e.target) && !e.target.closest('[data-time-anchor]')) closeTimePicker();
        const insidePop = e.target.closest('[data-popover="true"]');
        const isPopTrigger = e.target.closest('[data-action="open-pop"], [data-action="toggle-tip"], [data-time-anchor]');
        const target = e.target.closest('[data-action]');

        if (!insidePop && !isPopTrigger && (state.openPopover || state.infoTip)) {
          state.openPopover = null;
          state.infoTip = null;
          if (!target) {
            render();
            return;
          }
        }

        if (!target) {
          const compact = e.target.closest('.flight-route[data-active="false"]');
          if (compact) activateFlightRoute(compact.dataset.flightRoute, true);
          return;
        }
        const action = target.getAttribute('data-action');

        if (action === 'help') {
          const [title, body, ...items] = HELP[target.dataset.id];
          const rows = items.filter((_, i) => i % 2 === 0).map((heading,i) =>
            `<div><strong>${esc(heading)}</strong><p>${esc(items[i * 2 + 1])}</p></div>`).join('');
          openDialog(esc(title), '<p class="help-intro">' + esc(body) + '</p><div class="help-rows">' + rows + '</div>');
        } else if (action === 'close-dialog') {
          document.getElementById('help-dialog').close();
        } else if (action === 'edit-approved-trip' && canEditApprovedTrip(currentApproval)) {
          openEditTrip(target);
        } else if (action === 'continue-trip-edit' && canEditApprovedTrip(currentApproval)) {
          document.getElementById('help-dialog').close();
          editingTrip = true;
          visitedEditSections = false;
          state.step = 5;
          render();
          window.scrollTo({top:0});
        } else if (action === 'cancel-trip-edit' && editingTrip) {
          editingTrip = false;
          visitedEditSections = false;
          restoreTrip(approvedTrip.trip);
          render();
        } else if (action === 'toggle-earlier-returns') {
          state.showEarlierReturns = !state.showEarlierReturns;
          refreshFlightScreen();
        } else if (action === 'extra-flights') {
          const opened = state.extraFlights || (state.extraFlights = {});
          opened[state.flightTab] = target.getAttribute('aria-expanded') !== 'true';
          refreshFlightScreen();
        } else if (action === 'extra-hotels') {
          state.extraHotels = target.getAttribute('aria-expanded') !== 'true';
          render();
        } else if (action === 'edit-meeting') {
          if (timePicker) {
            closeTimePicker(true);
            return;
          }
          if (target.dataset.timeAnchor === 'home' && fromHomePopover) {
            stepHomePopover('time', fromHomePopover);
          } else if (state.openPopover || state.infoTip) {
            state.openPopover = null;
            state.infoTip = null;
            const context = target.dataset.timeAnchor;
            render();
            openTimePicker(document.querySelector(`[data-time-anchor="${context}"]`));
          } else {
            openTimePicker(target);
          }
        } else if (action === 'toggle-hotel-stop') {
          state.hotelStop = !state.hotelStop;
          refreshFlightScreen();
        } else if (action === 'toggle-timeline') {
          const tab = state.flightTab;
          state.timelineCollapsed[tab] = !state.timelineCollapsed[tab];
          refreshFlightScreen();
        } else if (action === 'inspect-hotel') {
          inspectHotel(target.dataset.id);
        } else if (action === 'toggle-hotel-map') {
          state.hotelMapCollapsed = !state.hotelMapCollapsed;
          const layout = target.closest('.hotels-layout');
          layout.classList.toggle('map-collapsed', state.hotelMapCollapsed);
          for (const control of layout.querySelectorAll('.hotel-inspect-hit')) {
            control.hidden = control.inert = state.hotelMapCollapsed;
          }
          target.setAttribute('aria-expanded', !state.hotelMapCollapsed);
          target.innerHTML = hotelMapToggleContent(state.hotelMapCollapsed);
          const mapState = hotelMap;
          if (!mapState) return;
          mapState.map.stop();
          const panel = target.closest('.hotel-map-panel');
          updateHotelMapFrame(panel.closest('.map-shell'));
          const resize = panel.getAnimations().find(animation => animation.transitionProperty === 'width');
          mapState.resizeAnimation = resize;
          const collapse = state.hotelMapCollapsed;
          const animate = !motionPreference.matches;
          if (collapse && resize) setHotelMapView(true, animate);
          const finishResize = () => {
            if (hotelMap !== mapState || mapState.resizeAnimation !== resize) return;
            mapState.map.invalidateSize({pan:collapse, animate:false});
            if (!collapse || !resize) setHotelMapView(collapse, animate);
          };
          if (resize) resize.finished.then(finishResize, finishResize);
          else finishResize();
        } else if (action === 'hotel-filter') {
          state.hotelFilter = target.dataset.id;
          render();
        } else if (action === 'flight-details') {
          const id = target.dataset.id;
          const f = OUTBOUND_FLIGHT_BY_ID.get(id) || RETURN_FLIGHT_BY_ID.get(id);
          openDialog(f.airline + (f.number ? ' ' + f.number : '') + ' · ' + f.depart + '–' + f.arrive, '<p>Прямой рейс · ' + f.duration + '</p><p>' + f.bag + ' · ' + fmt(f.price) + '</p>');
        } else if (action === 'open-pop') {
          const pop = target.dataset.pop;
          if (editingTrip && pop === 'project') return;
          const next = state.openPopover === pop ? null : pop;
          if (target.closest('.search-bar')) stepHomePopover(next, fromHomePopover);
          else {
            if (pop === 'review-dates') state.dateDraft = next ? [state.startDay, state.endDay] : null;
            state.openPopover = next;
            render();
          }
        } else if (action === 'pick-origin') {
          if (state.origin !== target.dataset.val) clearTripSelections();
          state.origin = target.dataset.val;
          stepHomePopover(!state.dest || state.dest === state.origin ? 'dest' : null, fromHomePopover);
        } else if (action === 'pick-dest') {
          if (state.dest !== target.dataset.val) clearTripSelections();
          state.dest = target.dataset.val;
          state.searchError.dest = false;
          stepHomePopover(!state.startDay || !state.endDay ? 'dates' : null, fromHomePopover);
        } else if (action === 'cal-day') {
          selectCalendarDay(Number(target.dataset.day));
          render();
        } else if (action === 'save-dates') {
          const [start, end] = state.dateDraft ?? [];
          if (!start || !end) return;
          if (editingTrip && state.openPopover === 'review-dates') {
            state.startDay = start;
            state.endDay = end;
            state.dateDraft = null;
            state.openPopover = null;
            state.reasonError = false;
            render();
            document.querySelector('[data-pop="review-dates"]')?.focus({preventScroll:true});
            return;
          }
          if (start !== state.startDay || end !== state.endDay) clearTripSelections();
          state.startDay = start;
          state.endDay = end;
          state.searchError.dates = false;
          stepHomePopover(state.dest && getDestObj().office ? 'time' : null, fromHomePopover);
          if (!timePicker) document.querySelector('[data-pop="dates"]')?.focus({preventScroll:true});
        } else if (action === 'pick-project') {
          if (editingTrip) return;
          state.project = target.getAttribute('data-val');
          state.openPopover = null;
          render();
          document.querySelector('[data-pop="project"]')?.focus({preventScroll:true});
        } else if (action === 'pick-goal') {
          state.goal = GOAL_CHIPS[Number(target.getAttribute('data-idx'))];
          render();
        } else if (action === 'find-tickets') {
          const destOk = Boolean(state.dest && state.dest !== state.origin);
          const datesOk = Boolean(state.startDay && state.endDay);
          if (!destOk || !datesOk) {
            state.searchError = { dest: !destOk, dates: !datesOk };
            state.openPopover = null;
            render();
            return;
          }
          state.searchError = { dest: false, dates: false };
          state.openPopover = null;
          state.step = 2;
          state.flightTab = 'out';
          render();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else if (action === 'go-step') {
          const next = Number(target.getAttribute('data-step'));
          if ((state.step === 4 && next !== 1) || (next > 1 && !isStep1Complete())) return;
          if (next >= 3 && (!getOutFlight() || !getRetFlight())) return;
          if (next === 5 && !getHotel()) return;
          navigateJourneyStep(next);
        } else if (action === 'go-step-2') {
          navigateJourneyStep(2);
        } else if (action === 'go-step-3') {
          if (getOutFlight() && getRetFlight()) navigateJourneyStep(3);
        } else if (action === 'go-step-5') {
          if (getOutFlight() && getRetFlight() && getHotel()) navigateJourneyStep(5);
        } else if (action === 'flight-tab') {
          activateFlightRoute(target.dataset.tab);
        } else if (action === 'pick-out' || action === 'pick-ret') {
          const outbound = action === 'pick-out';
          state[outbound ? 'outFlightId' : 'retFlightId'] = target.dataset.id;
          state.hoverFlightId = null;
          state.reasonError = false;
          if (outbound && !getRetFlight()) activateFlightRoute('ret', true);
          else if (!outbound && !getOutFlight()) activateFlightRoute('out', true);
          else refreshFlightScreen();
          window.tripAssistant.reanchor();
        } else if (action === 'pick-hotel') {
          state.hotelId = target.getAttribute('data-id');
          state.hotelInspectId = state.hotelId;
          state.reasonError = false;
          render();
          window.tripAssistant.reanchor();
        } else if (action === 'toggle-tip') {
          const tip = target.getAttribute('data-tip');
          state.infoTip = state.infoTip === tip ? null : tip;
          render();
        } else if (action === 'pick-reason') {
          const area = document.getElementById('reason-textarea');
          if (!area) return;
          area.value = target.dataset.reason;
          area.dispatchEvent(new Event('input', {bubbles: true}));
          scheduleReviewApproval(350);
        } else if (action === 'switch-alt') {
          state.hotelId = 'alt';
          state.reasonError = false;
          render();
        } else if (action === 'submit-trip') {
          if (state.step !== 5 || (approvedTrip && !editingTrip) || !getOutFlight() || !getRetFlight() || !getHotel()) return;
          if (editingTrip && (!canEditApprovedTrip(approvedTrip) || currentApproval !== approvedTrip)) return;
          const trip = snapshot();
          const exchange = getDirectExchange(trip);
          if (needsOverrunExplanation(trip, exchange) && !state.reason.trim()) {
            state.reasonError = true;
            render();
            const area = document.getElementById('reason-textarea');
            if (area) area.focus();
            return;
          }
          const changes = editingTrip ? tripChanges(approvedTrip.trip, trip) : [];
          if (editingTrip && !changes.length) return;
          if (editingTrip && currentApproval === approvedTrip && !approvalHistory.some(entry => entry.sentAt === approvedTrip.sentAt)) {
            approvalHistory.push(approvedTrip);
          }
          const sentAt = Date.now();
          currentApproval = {
            trip, changes, ownerId: employee.id, submittedBy: employee.name, manager: getProjectObj().manager,
            sentAt, reviewAt: reviewSchedule(sentAt), result: 'pending',
          };
          if (exchange) {
            currentApproval = {...currentApproval, result: 'approved',
              acceptedAt: approvedTrip.acceptedAt, bookedAt: sentAt,
              exchangeBase: approvedTrip.exchangeBase || approvedTrip.trip, directExchange: exchange};
            approvedTrip = currentApproval;
          }
          rememberApproval();
          editingTrip = false;
          visitedEditSections = false;
          state.reasonError = false;
          state.step = 4;
          state.approvalComplete = Boolean(exchange);
          state.statusDetailsOpen = false;
          state.statusChecksOpen = true;
          window.tripAssistant.capture();
          window.scrollTo({top:0, behavior:'instant'});
          render();
          if (!exchange) resolveApproval();
        } else if (action === 'back-to-edit' && currentApproval?.result === 'pending' && currentApproval.ownerId === employee.id) {
          clearTimeout(approvalTimer);
          approvalHistory.push({...currentApproval, result:'withdrawn', withdrawnAt:Date.now()});
          if (currentApproval.changes.length && approvedTrip) {
            currentApproval = approvedTrip;
            approvalHistory = approvalHistory.filter(entry => entry.sentAt !== approvedTrip.sentAt);
            restoreTrip(approvedTrip.trip);
          } else {
            currentApproval = null;
            state.step = 5;
          }
          rememberApproval();
          render();
          window.scrollTo({top:0});
        } else if (action === 'new-trip') {
          clearTimeout(approvalTimer);
          state = createInitialState();
          editingTrip = false;
          visitedEditSections = false;
          approvedTrip = null;
          currentApproval = null;
          approvalHistory = [];
          rememberApproval();
          render();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });

      restoreApproval();
      render();
    })();
