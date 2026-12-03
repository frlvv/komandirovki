    (function () {
      'use strict';

      const icon = (name, size = 16) =>
        `<img class="ui-icon" src="./assets/${name}.svg" width="${size}" height="${size}" alt="" aria-hidden="true">`;
      const ICON = {
        plane: icon('flight',24), airborne: icon('airborne'), chevron: icon('chevron'),
        check: icon('tick'), lock: icon('lock',18), dot: icon('notice',18)
      };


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

      const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
      const HERO_PHRASES = ['в командировку', 'на встречу', 'на конференцию', 'на обучение'];
      const TRIP_TITLES = {
        'Казань':'Трип в Лос-Казантос',
        'Санкт-Петербург':'Поездка в Петербург',
        'Екатеринбург':'Поездка в ЕКБ',
        'Новосибирск':'Поездка в Новосибирск',
        'Сочи':'Поездка в Сочи',
        'Нижний Новгород':'Поездка в Нижний',
        'Самара':'Поездка в Самару'
      };
      let homeHero;
      let homeTimePrompt = false;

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
      function flights(direction, source, timeDifference = 0) {
        return source.map(([depart, arrive, airline, price, number, fromAirport, toAirport], index) => {
          const depMin = minutes(depart);
          const arrivalClock = minutes(arrive);
          const nextDay = arrivalClock - timeDifference < depMin;
          const arrMin = arrivalClock + (nextDay ? 1440 : 0);
          const duration = arrMin - depMin - timeDifference;
          return { id: direction + '-' + (number ? number.replace(' ', '-') : index + 1), depart, arrive, depMin, arrMin,
            nextDay, timeDifference, airline, price, number, fromAirport, toAirport,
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
      // Route schedule snapshots, with local airport times and demo fares.
      const OFFICE_FLIGHTS = {
        'Санкт-Петербург': {
          out: flights('out', [
            ["01:00", "02:30", "Россия", 6450, "FV 6805", "SVO", "LED"],
            ['07:00', '08:30', 'Победа', 5400, 'DP 6825'],
            ['07:25', '09:00', 'Аэрофлот', 6500, 'SU 6'],
            ["08:00", "09:35", "Россия", 5400, "FV 6955", "SVO", "LED"],
            ["09:00", "10:30", "Россия", 8200, "FV 6801", "SVO", "LED"],
            ['09:10', '10:40', 'Победа', 5900, 'DP 6823'],
            ['09:20', '11:00', 'Аэрофлот', 6800, 'SU 10'],
            ["10:00", "11:30", "Россия", 7150, "FV 6213", "SVO", "LED"],
            ["10:55", "12:35", "Россия", 5400, "FV 6091", "SVO", "LED"],
            ["11:30", "13:05", "Россия", 7150, "FV 6006", "VKO", "LED"],
            ["12:30", "14:00", "Россия", 5750, "FV 6245", "SVO", "LED"],
            ["12:30", "14:05", "Победа", 7150, "DP 203", "VKO", "LED"],
            ["12:50", "14:25", "Победа", 6450, "DP 201", "VKO", "LED"],
            ["13:30", "14:55", "Аэрофлот", 6800, "SU 8", "SVO", "LED"],
            ["13:30", "15:00", "Россия", 5750, "FV 6047", "SVO", "LED"],
            ["13:50", "15:30", "Россия", 5750, "FV 6083", "SVO", "LED"],
            ["15:30", "17:00", "Аэрофлот", 7150, "SU 24", "SVO", "LED"],
            ["15:30", "17:00", "Россия", 8200, "FV 6495", "SVO", "LED"],
            ["16:00", "17:35", "Россия", 7150, "FV 6024", "VKO", "LED"],
            ['16:30', '18:05', 'Аэрофлот', 7900, 'SU 44'],
            ["17:00", "18:35", "Россия", 6800, "FV 6032", "VKO", "LED"],
            ["17:30", "19:00", "Аэрофлот", 6100, "SU 30", "SVO", "LED"],
            ["18:00", "19:30", "Россия", 7150, "FV 6519", "SVO", "LED"],
            ['18:30', '20:00', 'Аэрофлот', 8500, 'SU 32'],
            ["19:00", "20:35", "Россия", 5750, "FV 6020", "VKO", "LED"],
            ["20:00", "21:30", "Россия", 5400, "FV 6703", "SVO", "LED"],
            ["20:30", "22:05", "Россия", 8200, "FV 6180", "VKO", "LED"],
            ["21:20", "22:40", "Победа", 7850, "DP 205", "VKO", "LED"],
            ["21:30", "23:00", "Россия", 7150, "FV 6699", "SVO", "LED"],
            ["22:00", "23:35", "Россия", 8200, "FV 6018", "VKO", "LED"]
          ]),
          ret: flights('ret', [
            ["06:00", "07:35", "Россия", 8200, "FV 6810", "LED", "SVO"],
            ["07:00", "08:30", "Победа", 6450, "DP 6822", "LED", "SVO"],
            ["07:00", "08:40", "Россия", 7150, "FV 6051", "LED", "VKO"],
            ["07:30", "08:55", "Победа", 8200, "DP 206", "LED", "VKO"],
            ["08:00", "09:40", "Россия", 6100, "FV 6003", "LED", "VKO"],
            ["09:00", "10:40", "Россия", 6800, "FV 6005", "LED", "VKO"],
            ['10:00', '11:25', 'Аэрофлот', 6400, 'SU 7'],
            ["10:55", "12:30", "Россия", 7150, "FV 6132", "LED", "SVO"],
            ['12:00', '13:30', 'Аэрофлот', 7100, 'SU 11'],
            ["12:00", "13:35", "Россия", 7150, "FV 6042", "LED", "SVO"],
            ["13:00", "14:40", "Россия", 8200, "FV 6027", "LED", "VKO"],
            ["13:30", "15:05", "Россия", 5750, "FV 6092", "LED", "SVO"],
            ["14:30", "16:05", "Россия", 7850, "FV 6710", "LED", "SVO"],
            ["15:00", "16:40", "Россия", 6100, "FV 6021", "LED", "VKO"],
            ["16:00", "17:30", "Аэрофлот", 5750, "SU 29", "LED", "SVO"],
            ["16:00", "17:30", "Аэрофлот", 7150, "SU 9", "LED", "SVO"],
            ["16:00", "17:30", "Россия", 8200, "FV 5991", "LED", "SVO"],
            ["16:30", "18:05", "Россия", 6100, "FV 6084", "LED", "SVO"],
            ["17:00", "18:40", "Россия", 7150, "FV 6177", "LED", "VKO"],
            ["17:40", "19:15", "Россия", 6800, "FV 6050", "LED", "SVO"],
            ["17:40", "19:20", "Победа", 6800, "DP 202", "LED", "VKO"],
            ["17:55", "19:25", "Победа", 7850, "DP 6826", "LED", "SVO"],
            ["18:00", "19:35", "Аэрофлот", 7500, "SU 25", "LED", "SVO"],
            ["18:30", "20:10", "Победа", 7500, "DP 204", "LED", "VKO"],
            ["18:35", "20:10", "Россия", 6100, "FV 6498", "LED", "SVO"],
            ["19:25", "21:00", "Россия", 6800, "FV 6518", "LED", "SVO"],
            ['20:00', '21:30', 'Аэрофлот', 8200, 'SU 31'],
            ['20:50', '22:20', 'Победа', 5600, 'DP 6824'],
            ['21:00', '22:35', 'Аэрофлот', 8400, 'SU 33'],
            ["21:00", "22:40", "Россия", 7500, "FV 6169", "LED", "VKO"],
            ["22:00", "23:40", "Россия", 7500, "FV 6187", "LED", "VKO"]
          ])
        },
        'Екатеринбург': {
          out: flights('out', [
            ['08:25', '12:55', 'Аэрофлот', 8800, 'SU 1400'],
            ['09:45', '14:20', 'Аэрофлот', 9300, 'SU 1412'],
            ['13:35', '18:05', 'Аэрофлот', 9900, 'SU 1402'],
            ['17:40', '22:10', 'Аэрофлот', 10500, 'SU 1414'],
            ['21:20', '02:00', 'Аэрофлот', 8900, 'SU 1406'],
            ['23:25', '03:50', 'Победа', 7600, 'DP 6541']
          ], 120),
          ret: flights('ret', [
            ['08:30', '09:20', 'Аэрофлот', 8500, 'SU 1407'],
            ['13:55', '14:35', 'Аэрофлот', 9000, 'SU 1401'],
            ['15:20', '16:00', 'Аэрофлот', 9400, 'SU 1413'],
            ['19:05', '19:40', 'Аэрофлот', 10200, 'SU 1403'],
            ['20:00', '20:50', 'Аэрофлот', 9700, 'SU 1023']
          ], -120)
        },
        'Новосибирск': {
          out: flights('out', [
            ['00:55', '09:05', 'Аэрофлот', 12200, 'SU 1306'],
            ['01:30', '09:45', 'Аэрофлот', 12700, 'SU 1464'],
            ['09:20', '17:25', 'Аэрофлот', 13900, 'SU 1460'],
            ['21:05', '05:15', 'Аэрофлот', 13500, 'SU 1548'],
            ['22:20', '06:30', 'Аэрофлот', 12900, 'SU 1462'],
            ['22:45', '06:50', 'Победа', 10500, 'DP 6525']
          ], 240),
          ret: flights('ret', [
            ['06:25', '06:55', 'Аэрофлот', 11600, 'SU 1549'],
            ['07:50', '08:20', 'Победа', 10700, 'DP 6526'],
            ['10:15', '10:45', 'Аэрофлот', 12100, 'SU 1307'],
            ['18:55', '19:35', 'Аэрофлот', 13700, 'SU 1461'],
            ['21:25', '21:55', 'Аэрофлот', 13000, 'SU 1077'],
            ['23:55', '00:30', 'Аэрофлот', 12200, 'SU 1465']
          ], -240)
        }
      };
      const OUTBOUND_FLIGHT_BY_ID = new Map([...LEGACY_OUTBOUND_FLIGHTS, ...OUTBOUND_FLIGHTS,
        ...Object.values(OFFICE_FLIGHTS).flatMap(route => route.out)].map(flight => [flight.id, flight]));
      const RETURN_FLIGHT_BY_ID = new Map([...LEGACY_RETURN_FLIGHTS, ...RETURN_FLIGHTS,
        ...Object.values(OFFICE_FLIGHTS).flatMap(route => route.ret)].map(flight => [flight.id, flight]));

      const OFFICE_LOCATIONS = {
        'Казань': {coordinates: [55.778872, 49.129573], address: 'Спартаковская ул., 6, этаж 6'},
        'Санкт-Петербург': {coordinates: [59.9607, 30.4050], address: 'Свердловская наб., 44, стр. 2'},
        'Екатеринбург': {coordinates: [56.835564, 60.590872], address: 'ул. Хохрякова, 10'},
        'Новосибирск': {coordinates: [55.054526, 82.914851], address: 'Красный проспект, 98'}
      };
      const KAZAN_HOTELS = [
        { id: 'office', name: 'Отель IT-hotel ГАУ ИТ-парк', night: 3562.5, rating: '8,2',
          commuteFull: '≈5 мин до офиса', leaveOffset: 10,
          breakfast: true, freeCancel: true, photo: 'hotel-it-park.webp',
          address: 'Петербургская ул., 52', coordinates: [55.780214, 49.133444], checkIn: '15:00', checkOut: '12:00', luggage: true },
        { id: 'alt', name: 'Студия 3 Тат Хаус', night: 1473.5, rating: '7,9',
          commuteFull: '≈3 мин до офиса', leaveOffset: 8,
          breakfast: false, freeCancel: true, photo: 'hotel-tat-house.webp',
          address: 'Спартаковская ул., 35', coordinates: [55.779752, 49.130740], checkIn: '14:00', checkOut: '12:00' },
        { id: 'bilyar', name: 'Биляр Палас', night: 5840, rating: '8,7',
          commuteFull: '≈11 мин до офиса', leaveOffset: 16,
          breakfast: true, photo: 'hotel-bilyar.webp', address: 'Ул. Островского, 61',
          coordinates: [55.784083, 49.124886], checkIn: '15:00', checkOut: '12:00', luggage: true },
        { id: 'grand-kazan', name: 'Grand Hotel Kazan', night: 6900,
          commuteFull: '≈14 мин до офиса', leaveOffset: 19,
          photo: 'hotel-grand-kazan.webp', address: 'Петербургская ул., 1',
          coordinates: [55.785962, 49.125194], checkIn: '14:00', checkOut: '12:00', luggage: true },
        { id: 'davydov', name: 'Давыдов', night: 4380,
          commuteFull: '≈15 мин до офиса', leaveOffset: 20,
          breakfast: true, photo: 'hotel-davydov.webp', address: 'Ул. Нурсултана Назарбаева, 35а',
          coordinates: [55.772815, 49.139025], checkIn: '14:00', checkOut: '12:00' },
        { id: 'suleiman', name: 'Сулейман Палас', night: 4990,
          commuteFull: '≈10 мин до офиса', leaveOffset: 15,
          photo: 'hotel-suleiman.webp', address: 'Петербургская ул., 55',
          coordinates: [55.781276, 49.134190], checkIn: '14:00', checkOut: '12:00' },
        { id: 'usadba', name: 'Татарская усадьба', night: 4390,
          commuteMode: 'transport', commuteFull: '≈20 мин до офиса', leaveOffset: 25,
          photo: 'hotel-usadba.webp', address: 'Ул. Шигабутдина Марджани, 8',
          coordinates: [55.780932, 49.116682], checkIn: '14:00', checkOut: '12:00' },
        { id: 'cosmos', name: 'Cosmos Казань', night: 6150,
          commuteMode: 'transport', commuteFull: '≈25 мин до офиса', leaveOffset: 30,
          photo: 'hotel-cosmos.webp', address: 'Ул. Лесгафта, 7',
          coordinates: [55.78696, 49.14410], checkIn: '14:00', checkOut: '12:00' },
        { id: 'nogai', name: 'Ногай', night: 5650,
          commuteMode: 'transport', commuteFull: '≈25 мин до офиса', leaveOffset: 30,
          photo: 'hotel-nogai.webp', address: 'Профсоюзная ул., 16Б',
          coordinates: [55.791623, 49.115219], checkIn: '15:00', checkOut: '12:00' },
        { id: 'tasigo', name: 'Kazan Palace by TASIGO', night: 8190,
          commuteFull: '≈13 мин до офиса', leaveOffset: 18,
          photo: 'hotel-tasigo.webp', address: 'Ул. Калинина, 3Б',
          coordinates: [55.782739, 49.137720], checkIn: '15:00', checkOut: '12:00' },
        { id: 'tatarinn', name: 'ТатарИнн', night: 3900,
          commuteFull: '≈20 мин до офиса', leaveOffset: 25,
          breakfast: true, photo: 'hotel-tatarinn.jpg', address: 'ул. Шигабутдина Марджани, 6',
          coordinates: [55.781186, 49.116649], checkIn: '14:00', checkOut: '12:00' },
        { id: 'regina', name: 'Регина на Петербургской', night: 4750,
          commuteFull: '≈12 мин до офиса', leaveOffset: 17,
          breakfast: true, photo: 'hotel-regina.jpg', address: 'Петербургская ул., 11',
          coordinates: [55.785724, 49.125795], checkIn: '15:00', checkOut: '12:00' },
        { id: 'volga', name: 'Волга', night: 3650,
          commuteMode: 'transport', commuteFull: '≈25 мин до офиса', leaveOffset: 30,
          breakfast: true, photo: 'hotel-volga.jpg', address: 'ул. Саид-Галеева, 1',
          coordinates: [55.7945, 49.0957], checkIn: '14:00', checkOut: '12:00' },
        { id: 'crystal', name: 'Кристалл', night: 4600,
          commuteMode: 'transport', commuteFull: '≈22 мин до офиса', leaveOffset: 27,
          breakfast: true, photo: 'hotel-crystal.jpg', address: 'ул. Рустема Яхина, 8',
          coordinates: [55.789943, 49.101303], checkIn: '14:00', checkOut: '12:00' },
        { id: 'osobnyak', name: 'Особняк на Театральной', night: 4890,
          commuteFull: '≈24 мин до офиса', leaveOffset: 29,
          photo: 'hotel-osobnyak.jpg', address: 'Театральная ул., 3',
          coordinates: [55.795525, 49.123646], checkIn: '14:00', checkOut: '12:00' },
        { id: 'shalyapin', name: 'Шаляпин Палас', night: 7150,
          commuteFull: '≈19 мин до офиса', leaveOffset: 24,
          breakfast: true, photo: 'hotel-shalyapin.jpg', address: 'Университетская ул., 7/80',
          coordinates: [55.7878, 49.1194], checkIn: '14:00', checkOut: '12:00' },
        { id: 'doubletree', name: 'DoubleTree by Hilton Kazan City Center', night: 8950,
          commuteMode: 'transport', commuteFull: '≈23 мин до офиса', leaveOffset: 28,
          breakfast: true, photo: 'hotel-doubletree.jpg', address: 'ул. Чернышевского, 21',
          coordinates: [55.791871, 49.109576], checkIn: '15:00', checkOut: '12:00' },
        { id: 'ramada', name: 'Ramada by Wyndham Kazan City Centre', night: 8400,
          commuteMode: 'transport', commuteFull: '≈23 мин до офиса', leaveOffset: 28,
          breakfast: true, photo: 'hotel-ramada.jpg', address: 'ул. Чернышевского, 39',
          coordinates: [55.788851, 49.10464], checkIn: '14:00', checkOut: '12:00' },
        { id: 'mirage', name: 'Мираж', night: 9500,
          commuteMode: 'transport', commuteFull: '≈25 мин до офиса', leaveOffset: 30,
          breakfast: true, photo: 'hotel-mirage.jpg', address: 'Московская ул., 5',
          coordinates: [55.794, 49.1038], checkIn: '14:00', checkOut: '12:00' },
        { id: 'luciano', name: 'Luciano Hotel & SPA', night: 13800,
          commuteFull: '≈20 мин до офиса', leaveOffset: 25,
          breakfast: true, photo: 'hotel-luciano.jpg', address: 'ул. Островского, 26',
          coordinates: [55.787067, 49.117436], checkIn: '15:00', checkOut: '12:00' }
      ];

      const DEMO_HOTELS = [
        { id: 'office', name: 'Отель у офиса', photo: 'hotel-office.webp', night: 6000, commuteFull: '5 мин до офиса', leaveOffset: 10, breakfast: true },
        { id: 'alt', name: 'Отель Альтернатива', photo: 'hotel-alt.webp', night: 4800, commuteMode: 'transport', commuteFull: '25 мин до офиса', leaveOffset: 35, breakfast: true },
        { id: 'plaza', name: 'Центр Плаза', photo: 'hotel-plaza.webp', night: 4500, commuteMode: 'transport', commuteFull: '18 мин до офиса', leaveOffset: 28, breakfast: false },
        { id: 'grand', name: 'Гранд Отель', photo: 'hotel-grand.webp', night: 7500, commuteFull: '10 мин до офиса', leaveOffset: 15, breakfast: true }
      ];

      // The lodging addresses and photos identify real properties. Rates and commute times are demo estimates.
      function officeHotels(options) {
        return options.map(([id, name, address, coordinates, commuteMinutes, night, breakfast, checkIn, byTransport = false]) => ({
          id, name, address, coordinates, night, breakfast, checkIn, checkOut: '12:00',
          commuteMode: byTransport ? 'transport' : 'walk',
          photo: `hotel-${id}.jpg`,
          commuteFull: `≈${commuteMinutes} мин до офиса`, leaveOffset: commuteMinutes + 5
        })).sort((a, b) => a.leaveOffset - b.leaveOffset);
      }

      const OFFICE_HOTELS = {
        'Санкт-Петербург': officeHotels([
          ['okhta', 'Охтинская', 'Большеохтинский пр., 4', [59.9490, 30.4085], 18, 4450, true, '14:00'],
          ['karelia', 'Арт-отель Карелия', 'ул. Маршала Тухачевского, 27, корп. 2', [59.968788, 30.426585], 29, 4900, true, '14:00'],
          ['spb', 'Отель Санкт-Петербург', 'Пироговская наб., 5/2', [59.956667, 30.341667], 54, 6800, true, '15:00'],
          ["tavrichesky", "Отель Таврический 4 звезды", "ул. Лафонская, д. 6", [59.948402, 30.389], 21, 4200, false, null, true],
          ["tavricheskaya", "Гостиница Таврическая", "ул. Шпалерная, д. 53", [59.94795, 30.38921], 21, 3900, false, null, true],
          ["moy-piter", "Апарт-отель Мой Питер на Таврическом", "пер. Таврический, д. 5", [59.950042, 30.380134], 21, 6200, false, null, true],
          ["smolny-prospect", "Апарт-отель На Смольном проспекте", "Смольный пр-т, д. 7", [59.94435, 30.393375], 22, 6200, false, null, true],
          ["port-smolny", "Апарт-отель Port Comfort by Smolnyy", "Суворовский пр-т, д. 65б", [59.94476, 30.38865], 22, 6200, false, null, true],
          ["mercury", "Гостиница Меркурий", "ул. Таврическая, д. 39Б", [59.947897, 30.378], 22, 3900, false, null, true],
          ["juliata", "Апарт-отель Джулиата Июль", "ул. Очаковская, д. 7, 1 этаж", [59.944581, 30.3846], 22, 7600, false, null, true],
          ["favourite-garden", "Гостевой дом My Favourite Garden", "ул. Шпалерная, д. 44б", [59.949073, 30.367216], 23, 4700, false, null, true],
          ["bagration", "Отель Багратион", "Синопская наб., д. 66", [59.9362, 30.394], 24, 4700, false, null, true],
          ["iolanta", "Апарт-отель Иоланта", "ул. Чайковского, д. 65-67", [59.9463, 30.36248], 25, 5600, false, null, true],
          ["dejavu", "Гостевой дом Дежавю", "ул. Захарьевская, д. 27", [59.947554, 30.360398], 25, 5600, false, null, true],
          ["d-apartments", "D Apartments на Чайковского", "ул. Чайковского, д. 40", [59.946685, 30.359742], 25, 4200, false, null, true],
          ["radisson-sonya", "Гостиница Radisson Соня Санкт-Петербург", "пр. Литейный, д. 5/19", [59.946443, 30.3481], 27, 6200, false, null, true],
          ["rus", "Отель Русь", "ул. Артиллерийская, д. 1р", [59.941473, 30.3524], 27, 6200, false, null, true],
          ["vidi", "Отель VIDI", "пр-д Херсонский, д. 6", [59.929276, 30.386341], 27, 4900, false, null, true],
          ["port-ligovskiy", "Апарт-отель Port Comfort on Ligovskiy", "Лиговский пр-т, д. 29", [59.933595, 30.362113], 28, 4200, false, null, true],
          ["cosmos-nevsky", "Cosmos Санкт-Петербург Невский Отель", "ул. Гончарная, д. 4а", [59.930415, 30.364474], 28, 3900, false, null, true],
          ['rauktis', 'Апартаменты Rauktis', 'Свердловская наб., д. 58', [59.956219, 30.406788], 8, 4600, false, '14:00'],
          ['middle-ohta', 'Апарт-отель на Среднеохтинском', 'Среднеохтинский пр., д. 33', [59.955246, 30.415762], 15, 4400, false, '14:00'],
          ['nice-ohta', 'Апартаменты на Большеохтинском', 'Большеохтинский пр., д. 15, корп. 2', [59.951134, 30.41153], 17, 4300, false, '14:00'],
          ['parks-spb', 'Апартаменты Petersburg Parks', 'Пискарёвский пр., д. 25/2', [59.970623, 30.413811], 18, 4700, false, '14:00'],
          ['polustrovo', 'Отель Полюстрово', 'пр. Металлистов, д. 115А', [59.97477, 30.387529], 25, 4900, true, '14:00']
        ]),
        'Екатеринбург': officeHotels([
          ['tenet', 'TENET', 'ул. Хохрякова, 1А', [56.836642, 60.59206], 4, 4900, true, '14:00'],
          ['elements', 'Elements Ekaterinburg', 'пр. Ленина, 9А', [56.837164, 60.587281], 7, 5900, true, '14:00'],
          ['novotel', 'Novotel Екатеринбург Центр', 'ул. Энгельса, 7', [56.833097, 60.611273], 24, 7100, true, '15:00'],
          ["mexico", "Мини-отель Mexico", "ул. Попова, д. 1Б", [56.835067, 60.594196], 4, 4900, false, null, false],
          ["arbat", "Отель Арбат", "ул. Вайнера, д. 9а", [56.834774, 60.595728], 5, 7600, false, null, false],
          ["emerald", "Отель Эмеральд", "ул. Сакко и Ванцетти, д. 38", [56.837592, 60.586261], 6, 5600, false, null, false],
          ["gold-1905", "Gold 1905 Boutique Hotel", "пер. Театральный, д. 5а", [56.835715, 60.598069], 8, 5600, false, null, false],
          ["radius", "Апарт-отель Radius Central House", "ул. Малышева, д. 42а", [56.833472, 60.599047], 9, 7600, false, null, false],
          ["pilgrim", "Апарт-отель Пилигрим", "ул. Попова, д. 33А", [56.833082, 60.580568], 11, 4200, false, null, false],
          ["renome", "Отель Реноме", "ул. 8 Марта, д. 50", [56.827739, 60.601346], 18, 5600, true, null, false],
          ["green-park", "Грин Парк Отель", "ул. Народной Воли, д. 24", [56.824065, 60.599509], 23, 6200, false, null, false],
          ["bolshoy-ural", "Гостиница Большой Урал", "ул. Красноармейская, д. 1", [56.837501, 60.6176], 27, 6200, false, null, false],
          ["cosmos-ekb", "Cosmos Екатеринбург Отель", "ул. Мамина-Сибиряка, д. 98", [56.836696, 60.618389], 27, 6200, true, null, false],
          ["atrium", "Атриум Палас Отель", "ул. Куйбышева, д. 44", [56.827497, 60.616165], 29, 4200, false, null, false],
          ["ural", "Гостиница Урал", "ул. Мичурина, д. 57", [56.840317, 60.6298], 19, 5600, false, null, true],
          ["marins-ekb", "Отель Marins Екатеринбург", "ул. Челюскинцев, д. 106", [56.855979, 60.606233], 19, 4200, false, null, true],
          ["slide", "Отель SLIDE Bleisure & MICE HOTEL", "ул. Народной Воли, д. 83", [56.828064, 60.62905], 19, 7600, false, null, true],
          ["congress-ekb", "Конгресс-отель Екатеринбург", "ул. Бебеля, д. 59", [56.853907, 60.553259], 21, 4900, true, null, true],
          ["suite-ekb", "Мини-отель Сьют", "пр. Ленина, д. 66А", [56.841867, 60.641474], 21, 5600, false, null, true],
          ["alexandrovsky", "Парк-Отель Александровский", "ул. Щорса, д. 24", [56.81186, 60.63231], 23, 3900, false, null, true],
          ['aviator-ekb', 'Мини-отель Авиатор Сити', 'ул. Вайнера, д. 13', [56.832901, 60.597294], 8, 4200, false, '14:00'],
          ['hyatt-regency-ekb', 'Хаятт Ридженси Екатеринбург', 'ул. Бориса Ельцина, д. 8', [56.842896, 60.591358], 12, 10400, true, '15:00'],
          ['hyatt-place-ekb', 'Хаятт Плейс Екатеринбург', 'ул. Репина, стр. 1/2', [56.835171, 60.575226], 16, 7500, true, '15:00']
        ]),
        'Новосибирск': officeHotels([
          ['red', 'Red Hotel', 'Красный проспект, 153А', [55.055844, 82.908757], 9, 3500, false, '14:00'],
          ['azimut', 'AZIMUT Сибирь', 'ул. Ленина, 21', [55.029444, 82.905], 39, 4600, true, '14:00'],
          ['domina', 'Domina Новосибирск', 'ул. Ленина, 26', [55.029368, 82.90691], 38, 7200, true, '14:00'],
          ["gostinits-krasny", "Апарт-отель Гостиниц.NET на Красном проспекте", "пр-кт Красный, д.182/3", [55.05728, 82.914896], 5, 7600, false, null, false],
          ["aterra", "Отель Атерра", "ул. Писарева, д. 1а", [55.048914, 82.9128], 11, 5600, false, null, false],
          ["jet", "Апарт-отель Jet Apartments", "ул. Железнодорожная, д. 15", [55.047462, 82.906], 16, 4900, false, null, false],
          ["globus", "Отель Глобус", "ул. Лермонтова, д. 43/1", [55.045434, 82.92511], 20, 4900, false, null, false],
          ["apartloft", "Апарт-отель ApartLoft", "ул. Нарымская, д. 27", [55.045547, 82.902796], 21, 4200, false, null, false],
          ["apartville", "Апарт-отель APARTVILLE", "ул. Некрасова, д. 65/1", [55.047017, 82.93818], 28, 3900, false, null, false],
          ["tor", "Отель Тор", "ул. Дуси Ковальчук, д. 410/1", [55.066746, 82.932153], 28, 3900, false, null, false],
          ["marins-nsk", "Отель Marins Новосибирск", "Вокзальная магистраль, д. 1", [55.035466, 82.900637], 37, 3900, false, null, false],
          ["bonapart", "Апарт-отель BonApart", "ул. Ядринцевская, д. 71", [55.034879, 82.935045], 20, 4900, false, null, true],
          ["cosmos-nsk", "Cosmos Новосибирск Отель", "ул. Дмитрия Шамшурина, д. 37", [55.032782, 82.899608], 20, 4900, false, null, true],
          ["autograph", "Отель Grand Autograph Hotel Novosibirsk", "ул. Орджоникидзе, д. 31", [55.0316, 82.92362], 20, 3900, false, null, true],
          ["ramada-nsk", "Гостиница Ramada by Wyndham", "ул. Победы, д. 55", [55.067682, 82.8787], 20, 7600, false, null, true],
          ["central-nsk", "Гостиница Центральная", "ул. Ленина, д. 3", [55.02959, 82.91719], 20, 5600, false, null, true],
          ["gostinits-zakamensky", "Апарт-отель Гостиниц.NET на Закаменском", "Октябрьский р-н, мкр. Закаменский, д. 27", [55.036912, 82.952347], 21, 4700, false, null, true],
          ["doubletree-nsk", "DoubleTree by Hilton Hotel Novosibirsk", "Каменская ул., д. 7/1", [55.02635, 82.92839], 22, 5600, false, null, true],
          ["gostinits-bolshevistskaya", "Апарт-отель Гостиниц.NET на Большевистской", "ул. Большевистская, д. 37", [55.01051, 82.93229], 27, 5600, false, null, true],
          ["river-park", "Гостиница River Park", "ул. Добролюбова, д. 2", [55.002676, 82.943624], 30, 3900, false, null, true],
          ['room-krasny', 'Апартаменты Room Hotel', 'Красный проспект, д. 104', [55.055811, 82.914474], 4, 4200, false, '14:00'],
          ['dinastiya', 'Апартаменты Династия', 'Красный проспект, д. 153А', [55.055791, 82.908788], 9, 3900, false, '14:00']
        ])
      };

      const CITY_HOTEL_POINTS = {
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
          reviewFlightEdit: null,
          originalDates: null,
          showEarlierReturns: false,
          outFlightId: null,
          retFlightId: null,
          hoverFlightId: null,
          timelineCollapsed: {out:true, ret:true},
          hotelStop: false,
          hotelFilter: 'all',
          hotelMapCollapsed: false,
          hotelInspectId: null,

          hotelId: null,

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
        const dates = t => tripDateRange(t.startDay, t.endDay);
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
        if (hotelChanged && (!trip.hotelId || !previous.hotelId || trip.overrun.hotelOver ||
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

      function markReviewChange(content, previous, key, style = 'value', badgeAbove = false) {
        if (!previous) return content;
        const id = 'old-variant-' + key;
        const label = `<span class="review-change-label" aria-hidden="true">
          <span class="review-change-pill"><span class="review-change-icon"></span><span>Что изменилось</span></span>
        </span>`;
        const preview = `<div class="step-peek review-old-variant" id="${id}" role="tooltip">
          <strong class="review-old-title">Старый вариант</strong>${previous}
        </div>`;
        return `<div class="review-changed review-changed-${style}"${badgeAbove ? ' data-badge-above data-badge-centered' : ''} tabindex="0" aria-describedby="${id}">
          ${content}${style === 'date' ? `<div class="review-date-change-details">${label}${preview}</div>` : label + preview}
        </div>`;
      }

      function updateReviewChangeLabels() {
        const placements = [...document.querySelectorAll('.review-changed-value:not([data-badge-centered])')].map(field => {
          const card = field.closest('.review-booking-card');
          const label = field.querySelector(':scope > .review-change-label');
          if (!card || !label?.offsetWidth) return null;
          const bounds = field.getBoundingClientRect();
          const right = card.getBoundingClientRect().right - parseFloat(getComputedStyle(card).paddingRight);
          return [field, bounds.right + 16 + label.offsetWidth > right];
        });
        for (const [field, above] of placements.filter(Boolean)) field.toggleAttribute('data-badge-above', above);
      }
      window.addEventListener('resize', updateReviewChangeLabels);
      document.fonts.ready.then(updateReviewChangeLabels);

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

      const historyTimeZone = 'Europe/Moscow';
      const historyClock = new Intl.DateTimeFormat('ru-RU', {timeZone:historyTimeZone, hour:'2-digit', minute:'2-digit'});
      const historyDay = new Intl.DateTimeFormat('ru-RU', {timeZone:historyTimeZone, day:'numeric', month:'long'});
      const historyDayKey = new Intl.DateTimeFormat('ru-RU', {timeZone:historyTimeZone, dateStyle:'short'});

      function reviewSchedule(now) {
        const moscowOffset = 3 * 3600000;
        const moscow = new Date(now + moscowOffset);
        if (moscow.getUTCHours() < 16) return now;
        do { moscow.setUTCDate(moscow.getUTCDate() + 1); }
        while (moscow.getUTCDay() === 0 || moscow.getUTCDay() === 6);
        moscow.setUTCHours(9,0,0,0);
        return moscow.getTime() - moscowOffset;
      }

      function resolveApproval(earliest = currentApproval.sentAt + 3500) {
        clearTimeout(approvalTimer);
        const pending = currentApproval;
        approvalTimer = setTimeout(() => {
          if (currentApproval !== pending || pending.result !== 'pending') return;
          if (Date.now() < earliest) return resolveApproval(earliest);
          const acceptedAt = Date.now();
          const previousPill = document.querySelector('.trip-page [data-action="trip-history"]')?.getBoundingClientRect();
          const hadDocuments = Boolean(document.querySelector('.trip-page [data-action="trip-documents"]'));
          currentApproval = {...pending, result:'approved', acceptedAt, bookedAt:acceptedAt};
          approvedTrip = currentApproval;
          rememberApproval();
          state.approvalComplete = true;
          if (state.step === 4) {
            if (document.querySelector('.journey-title-editor [contenteditable]')) {
              const updated = document.createElement('template');
              updated.innerHTML = renderStep4();
              document.querySelector('.trip-page-actions').replaceWith(updated.content.querySelector('.trip-page-actions'));
            } else render();
            const history = document.querySelector('#help-dialog[open] .trip-page-history');
            if (history) {
              const openChanges = new Set([...history.querySelectorAll('.trip-history-change[open]')].map(item => item.dataset.change));
              history.outerHTML = tripHistoryContent();
              for (const item of document.querySelectorAll('#help-dialog .trip-history-change')) {
                item.open = openChanges.has(item.dataset.change);
              }
              layoutTripDialog(document.getElementById('help-dialog'), true);
            }
            if (!motionPreference.matches && previousPill) {
              const pill = document.querySelector('.trip-page [data-action="trip-history"]');
              const documents = document.querySelector('.trip-page [data-action="trip-documents"]');
              const next = pill.getBoundingClientRect();
              pill.animate([{transform:`translateX(${previousPill.left - next.left + (previousPill.width - next.width)/2}px)`},{transform:'none'}],
                {duration:320,easing:'cubic-bezier(.22,.75,.22,1)'});
              if (!hadDocuments) documents?.animate([{opacity:0,transform:'translateX(-10px) scale(.96)'},{opacity:1,transform:'none'}],
                {duration:300,easing:'cubic-bezier(.22,.75,.22,1)'});
            }
          }
        }, Math.max(0, earliest - Date.now()));
      }

      function restoreTrip(trip) {
        Object.assign(state, trip);
        state.step = 4;
        state.approvalComplete = currentApproval?.result === 'approved';
        state.openPopover = null;
        state.infoTip = null;
        state.hoverFlightId = null;
        state.originalDates = null;
      }

      const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
      const toTime = minutes => {
        const local = ((minutes % 1440) + 1440) % 1440;
        return String(Math.floor(local / 60)).padStart(2, '0') + ':' + String(local % 60).padStart(2, '0');
      };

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

      function tripDate(day) {
        return new Date(Date.UTC(2026, 11, day));
      }

      const tripDayFormatter = new Intl.DateTimeFormat('ru', {day:'numeric', month:'long', timeZone:'UTC'});
      const tripDayText = day => tripDayFormatter.format(tripDate(day));
      function tripDateRange(start, end) {
        if (!start || !end) return '';
        const first = tripDate(start), last = tripDate(end);
        return first.getUTCMonth() === last.getUTCMonth()
          ? `${first.getUTCDate()}–${tripDayText(end)}`
          : `${tripDayText(start)} — ${tripDayText(end)}`;
      }

      function getDatesLabel() {
        if (!state.startDay) return '';
        if (!state.endDay) return `${tripDayText(state.startDay)} — обратно`;
        return `${getShortDates()} · ${pluralNights(getNights())}`;
      }

      function getShortDates() {
        return tripDateRange(state.startDay, state.endDay);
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
        if (OFFICE_HOTELS[destination]) return OFFICE_HOTELS[destination];
        const points = CITY_HOTEL_POINTS[destination];
        return points ? DEMO_HOTELS.map((hotel, index) => ({...hotel, coordinates: points[index]})) : DEMO_HOTELS;
      }

      function getHotelById(destination, id) {
        return getAvailableHotels(destination).find(h => h.id === id)
          || (OFFICE_HOTELS[destination] && DEMO_HOTELS.find(h => h.id === id)) || null;
      }

      function getHotel() {
        return getHotelById(state.dest, state.hotelId);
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

      function hotelNeedsApproval(hotel) {
        return getHotelTotal(hotel) > getHotelLimitTotal();
      }

      function formatHotelAddress(address) {
        return esc(address.replace(/(?<=[\s,])((?:д|дом|к|корп|корпус|стр|строение|лит)\.)[ \t]*(?=\d|[а-я]$)/giu, '$1\u00a0')
          .replace(/([^\s,]+),? ([0-9][0-9/а-я-]*)$/iu, (match) => match.replace(/ (?=[0-9])/, '\u00a0')));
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

      function isStep1Complete() {
        return Boolean(state.dest && state.dest !== state.origin && state.startDay && state.endDay);
      }

      function hotelMorningTiming(hotel) {
        const m = getMeeting();
        if (m.minutes === null) return hotel.commuteFull;
        const leave = toTime(m.minutes - hotel.leaveOffset);
        return `К ${m.short} → выход в ${leave} · ${hotel.commuteFull}`;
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

      const calendarMonths = [11, 12, 13].map(month => {
        const first = new Date(Date.UTC(2026, month, 1));
        return {
          firstDay: 1 + (first - tripDate(1)) / 864e5,
          length: new Date(Date.UTC(2026, month + 1, 0)).getUTCDate(),
          offset: (first.getUTCDay() + 6) % 7,
          label: new Intl.DateTimeFormat('ru', {month:'long', timeZone:'UTC'}).format(first) + ' ' + first.getUTCFullYear()
        };
      });

      const calendarMonthIndex = day => Math.max(0, calendarMonths.findLastIndex(month => day >= month.firstDay));
      const calendarSelection = () => state.dateDraft ?? [state.startDay, state.endDay];
      const calendarSlide = springFrames(420, 41);
      const calendarHeight = springFrames(260, 24);
      const calendarText = springFrames(420, 32);

      function renderCalendarMonth(index) {
        const {firstDay, length, offset} = calendarMonths[index];
        return `<div class="cal-grid">
          ${'<div aria-hidden="true"></div>'.repeat(offset)}
          ${Array.from({length}, (_, i) => {
            const day = firstDay + i;
            return `<div class="cal-cell"><button type="button" class="cal-day" data-action="cal-day" data-day="${day}"
              aria-label="${tripDayText(day)}" aria-pressed="false">${i + 1}</button></div>`;
          }).join('')}
        </div>`;
      }

      function renderCalendarPopover() {
        const index = calendarMonthIndex(calendarSelection()[0]);
        const editingDates = state.openPopover === 'review-dates';
        return `<div ${editingDates ? 'id="trip-date-calendar" role="dialog"' : ''} class="popover cal-pop align-right" data-popover="true" data-month="${index}" aria-label="Даты поездки">
          <div class="cal-head">
            <span class="cal-month cal-roll"><span>${calendarMonths[index].label}</span></span>
            <div class="cal-nav">
              <button type="button" data-action="cal-month" data-direction="-1" aria-label="Предыдущий месяц"><span aria-hidden="true"></span></button>
              <button type="button" data-action="cal-month" data-direction="1" aria-label="Следующий месяц"><span aria-hidden="true"></span></button>
            </div>
          </div>
          <div class="cal-week">${['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(day => `<span class="cal-wd">${day}</span>`).join('')}</div>
          <div class="cal-view">${renderCalendarMonth(index)}</div>
          <div class="cal-foot">
            <div class="cal-selection" aria-live="polite">
              <span class="cal-hint cal-roll"><span></span></span>
              <div class="cal-range-summary" aria-hidden="true">
                <span class="cal-dates"></span>
                <span class="cal-nights"></span>
              </div>
            </div>
            <div class="cal-actions">
              ${editingDates ? '<button type="button" class="btn-secondary" data-action="cancel-review-dates">Отмена</button>' : ''}
              <button type="button" class="btn-primary cal-save" data-action="save-dates">${editingDates ? 'Сохранить' : 'Выбрать'}</button>
            </div>
          </div>
        </div>`;
      }

      function calendarRangeFrom(anchor, day) {
        return [Math.min(anchor, day), Math.max(anchor, day)];
      }

      function selectCalendarDay(day) {
        const [start, end] = calendarSelection();
        if (day === start) state.dateDraft = [end, null];
        else if (day === end) state.dateDraft = [start, null];
        else if (!start) state.dateDraft = [day, null];
        else if (!end) state.dateDraft = calendarRangeFrom(start, day);
        else if (state.openPopover === 'review-dates') {
          const anchor = day - start <= end - day ? end : start;
          state.dateDraft = calendarRangeFrom(anchor, day);
        } else state.dateDraft = [day, null];
      }

      function updateCalendarText(element, text, animate, direction = 1) {
        const current = element.lastElementChild;
        if (current.textContent === text) return;
        const incoming = current.getAnimations()[0];
        if (animate && text && incoming && Number(incoming.currentTime) < 180) {
          current.textContent = text;
          return;
        }
        element.replaceChildren(current);
        current.getAnimations().forEach(animation => animation.cancel());
        if (!animate || motionPreference.matches || !current.textContent || !text) {
          current.textContent = text;
          return;
        }
        const next = document.createElement('span');
        next.textContent = text;
        element.append(next);
        current.setAttribute('aria-hidden', 'true');
        const frames = outgoing => calendarText.map(value => {
          const progress = Math.max(0, Math.min(1, value));
          return {
            transform:`translateY(${direction * (outgoing ? -progress : 1 - progress) * 100}%)`,
            opacity:outgoing ? 1 - progress : progress,
            filter:`blur(${(outgoing ? progress : 1 - progress) * 2}px)`
          };
        });
        current.animate(frames(true), {duration:700, fill:'forwards'}).finished.then(() => current.remove(), () => {});
        next.animate(frames(false), {duration:700});
      }

      function updateCalendarNumbers(element, text, animate) {
        const parts = text.split(/(\d+)/);
        if (!element.hasChildNodes()) {
          parts.forEach((part, index) => {
            if (index % 2 === 0) {
              element.append(document.createTextNode(part));
            } else {
              const number = document.createElement('span');
              number.className = 'cal-number cal-roll';
              number.append(document.createElement('span'));
              element.append(number);
            }
          });
        }

        parts.forEach((part, index) => {
          const node = element.childNodes[index];
          if (node.nodeType === Node.TEXT_NODE) {
            if (node.data !== part) node.data = part;
          } else {
            updateCalendarText(node, part, animate);
          }
        });
      }

      function paintCalendar(panel, preview = null, animate = true, anchor = calendarSelection()[0]) {
        const [start, end] = calendarSelection();
        const grid = panel.querySelector('.cal-grid:not(.cal-grid-leaving)');
        grid.classList.toggle('cal-previewing', preview !== null);
        const first = preview !== null ? Math.min(anchor, preview) : start;
        const last = preview !== null ? Math.max(anchor, preview) : end;
        for (const cell of grid.querySelectorAll('.cal-cell')) {
          const button = cell.firstElementChild;
          const day = Number(button.dataset.day);
          const edge = day === start || day === end;
          const inRange = Boolean(last && first !== last && day >= first && day <= last);
          if (inRange) cell.dataset.range = day === first ? 'start' : day === last ? 'end' : 'middle';
          cell.classList.toggle('in-range', inRange);
          button.classList.toggle('edge', edge);
          button.setAttribute('aria-pressed', edge);
        }
        const selection = panel.querySelector('.cal-selection');
        const hint = selection.querySelector('.cal-hint');
        const summary = selection.querySelector('.cal-range-summary');
        const hasRange = Boolean(end);
        const hadRange = selection.hasAttribute('data-has-range');
        if (hasRange) {
          updateCalendarNumbers(summary.querySelector('.cal-dates'), tripDateRange(start, end), animate && hadRange);
          updateCalendarNumbers(summary.querySelector('.cal-nights'), pluralNights(end - start), animate && hadRange);
        } else {
          updateCalendarText(hint, start ? tripDayText(start) + ' — обратно' : 'Выберите вылет', animate && !hadRange);
        }
        selection.toggleAttribute('data-has-range', hasRange);
        hint.setAttribute('aria-hidden', hasRange);
        summary.setAttribute('aria-hidden', !hasRange);
        panel.querySelector('.cal-save').disabled = !end;
        const [previous, next] = panel.querySelectorAll('.cal-nav button');
        previous.disabled = Number(panel.dataset.month) === 0;
        next.disabled = Number(panel.dataset.month) === calendarMonths.length - 1;
      }

      function changeCalendarMonth(panel, direction, trigger) {
        const index = Number(panel.dataset.month) + direction;
        if (!calendarMonths[index]) return;
        const view = panel.querySelector('.cal-view');
        const height = view.offsetHeight;
        view.getAnimations().forEach(animation => animation.cancel());
        view.querySelector('.cal-grid-leaving')?.remove();
        const old = view.firstElementChild;
        const width = view.clientWidth;
        const transform = getComputedStyle(old).transform;
        const startX = transform === 'none' ? 0 : new DOMMatrixReadOnly(transform).m41;
        const startOpacity = Number(getComputedStyle(old).opacity);
        old.getAnimations().forEach(animation => animation.cancel());
        old.classList.add('cal-grid-leaving');
        old.inert = true;
        view.insertAdjacentHTML('beforeend', renderCalendarMonth(index));
        panel.dataset.month = index;
        updateCalendarText(panel.querySelector('.cal-month'), calendarMonths[index].label, true, direction);
        paintCalendar(panel);
        if (trigger.disabled) panel.querySelector('.cal-nav button:not(:disabled)')?.focus({preventScroll:true});
        if (motionPreference.matches) {
          old.remove();
          return;
        }
        const next = view.lastElementChild;
        const slide = (element, outgoing) => element.animate(calendarSlide.map(value => ({
          transform:`translateX(${outgoing ? startX + (-direction * width - startX) * value : (startX + direction * width) * (1 - value)}px)`,
          opacity:outgoing ? startOpacity * (1 - value) : .4 + .6 * value
        })), {duration:700, fill:outgoing ? 'forwards' : 'none'});
        slide(old, true).finished.then(() => old.remove(), () => {});
        slide(next, false);
        if (height !== next.offsetHeight) {
          const difference = next.offsetHeight - height;
          view.animate(calendarHeight.map(value => ({height:`${height + difference * value}px`})), {duration:700});
        }
      }

      function bindCalendar() {
        const panel = document.querySelector('.cal-pop');
        if (!panel) return;
        const view = panel.querySelector('.cal-view');
        const dayAt = element => {
          const button = element?.closest('.cal-day');
          return button && view.contains(button) ? Number(button.dataset.day) : null;
        };
        let dragStart = null;
        let dragAnchor = null;
        let dragPointer = null;
        view.addEventListener('pointerdown', event => {
          if (!event.isPrimary || event.button !== 0) return;
          dragStart = dayAt(event.target);
          dragAnchor = dragStart;
          const [start, end] = calendarSelection();
          if (state.openPopover === 'review-dates' && end) {
            if (dragStart === start) dragAnchor = end;
            if (dragStart === end) dragAnchor = start;
          }
          dragPointer = event.pointerId;
        });
        view.addEventListener('pointermove', event => {
          const day = dayAt(document.elementFromPoint(event.clientX,event.clientY));
          if (dragStart && event.pointerId === dragPointer && event.buttons === 1 && day && day !== dragStart) {
            if (!view.hasPointerCapture(event.pointerId)) view.setPointerCapture(event.pointerId);
            paintCalendar(panel, day, false, dragAnchor);
            return;
          }
          const [start, end] = calendarSelection();
          if (!dragStart && start && !end && event.pointerType === 'mouse') paintCalendar(panel, day, false);
        });
        function finishDrag(event) {
          if (dragPointer !== event.pointerId) return;
          const captured = view.hasPointerCapture(event.pointerId);
          const day = captured ? dayAt(document.elementFromPoint(event.clientX,event.clientY)) : null;
          if (event.type === 'pointerup' && day && day !== dragStart && day !== dragAnchor) {
            state.dateDraft = calendarRangeFrom(dragAnchor, day);
          }
          if (captured) paintCalendar(panel);
          dragStart = dragAnchor = dragPointer = null;
        }
        view.addEventListener('pointerup', finishDrag);
        view.addEventListener('pointercancel', finishDrag);
        view.addEventListener('pointerleave', () => {
          if (dragPointer === null || !view.hasPointerCapture(dragPointer)) {
            dragStart = dragAnchor = dragPointer = null;
            paintCalendar(panel, null, false);
          }
        });
        panel.classList.add('cal-initial');
        paintCalendar(panel, null, false);
        requestAnimationFrame(() => panel.classList.remove('cal-initial'));
      }

      function homePopoverBounds() {
        return (timePicker?.anchor.dataset.timeAnchor === 'home' ? timePicker.element :
          document.querySelector('.search-bar .popover'))?.getBoundingClientRect();
      }

      function stepHomePopover(next, before) {
        homeTimePrompt = next === 'time';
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

        return `
          <div class="start-shell">
            <section class="start-hero" aria-labelledby="start-title">
              <div class="hero-copy">
                <div class="home-title-stage" id="start-title">
                  <div class="home-intro-heading">
                    <h1 class="start-title" aria-label="Собираемся в командировку"><span aria-hidden="true">Собираемся</span> <span class="home-roll-slot" aria-hidden="true"></span></h1>
                  </div>
                  <div class="home-trip-heading" aria-hidden="true" inert>
                    <div class="home-trip-name-frame">
                      <span class="home-title-glow" aria-hidden="true"></span>
                      <h1 class="start-title home-trip-name"><span class="home-trip-placeholder" aria-hidden="true"></span><span class="home-trip-title-text"></span></h1>
                      <button class="home-edit-title review-date-trigger" type="button" aria-label="Изменить название поездки">${icon('edit',16)}</button>
                    </div>
                  </div>
                </div>
                <div class="home-caption-stage">
                  <p class="home-intro-caption">Подберите рейсы и отель, затем отправьте поездку на согласование</p>
                  <p class="home-trip-caption" aria-hidden="true"><span class="home-title-spark" aria-hidden="true"></span>Придумали название, чтобы не путаться в своих командировках</p>
                </div>
              </div>
              <div class="start-form-block">
              <div class="search-bar">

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
                  <span class="seg-label">Время встречи</span>
                  <span class="seg-val ${meeting.id === 'any' ? 'placeholder' : ''}">${esc(meeting.short)}</span>
                </button>
              </div>
              ${isStep1Complete() ? '<div class="start-cta-wrap"><button type="button" class="btn-primary start-cta" data-action="find-tickets">Подобрать рейсы и отель</button></div>' : ''}
              </div>
              <div class="start-meta">
                <span><i class="home-project-icon" aria-hidden="true"></i>${esc(proj.name)}</span>
                <span>${icon('home-approver',20)} Согласует ${esc(proj.manager)}</span>
              </div>
              </div>
            </section>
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

      function renderStepPreviewCard(stage, content, tab = '') {
        return `<button type="button" class="step-peek-row" data-action="go-step" data-step="${stage}"${tab ? ` data-tab="${tab}"` : ''}>${content}</button>`;
      }

      function renderFlightPreview(flight, outbound, trip = state, onProgressBar = false) {
        if (!flight) return '';
        const route = outbound ? [trip.origin, trip.dest] : [trip.dest, trip.origin];
        const content = `
          ${onProgressBar ? icon(outbound ? 'review-out' : 'review-back',24) : ''}
          ${renderCarrier(flight.airline, 'peek-carrier')}
          <span class="step-peek-copy"><strong>${esc(route.join(' – '))}</strong><small>${flight.depart}–${flight.arrive}</small></span>`;
        return onProgressBar ? renderStepPreviewCard(2, content, outbound ? 'out' : 'ret')
          : `<div class="step-peek-row">${content}</div>`;
      }

      function renderHotelPreview(hotel, name, nights, onProgressBar = false) {
        if (!hotel) return '';
        const content = `
          <img class="step-peek-photo" src="./assets/${esc(hotel.photo)}" alt="">
          <span class="step-peek-copy"><strong>${esc(name)}</strong><small>${pluralNights(nights)}</small></span>`;
        return onProgressBar ? renderStepPreviewCard(3, content) : `<div class="step-peek-row">${content}</div>`;
      }

      function renderTripTitle(title, id = '', canRename = true) {
        return `<div class="journey-title-editor">
          <h1${id ? ` id="${id}"` : ''} class="home-trip-name"><span class="home-trip-placeholder" aria-hidden="true"></span><span class="home-trip-title-text">${esc(title)}</span></h1>
          ${canRename ? `<button type="button" class="home-edit-title review-date-trigger" aria-label="Изменить название поездки">${icon('edit',16)}</button>` : ''}
        </div>`;
      }

      function renderTripDates(canEdit, originalDates = state.originalDates) {
        const open = state.openPopover === 'review-dates';
        const current = tripDateRange(state.startDay, state.endDay);
        const previous = originalDates ? tripDateRange(...originalDates) : '';
        const content = `${icon('date')} <span>${esc(current)}</span>`;
        const dates = canEdit ? `<button class="trip-date-value" type="button" data-action="open-pop" data-pop="review-dates"
          aria-haspopup="dialog" aria-controls="trip-date-calendar" aria-expanded="${open}">${content}</button>`
          : `<span class="trip-date-value">${content}</span>`;
        return `<div class="trip-date-meta">
          ${markReviewChange(dates, previous && previous !== current ? renderPreviousText(previous) : '', 'trip-dates', 'date')}
          ${open ? renderCalendarPopover() : ''}
        </div>`;
      }

      function renderStepsBar() {
        const out = getOutFlight();
        const back = getRetFlight();
        const hotel = getHotel();
        const active = state.step === 5 ? 2 : state.step === 3 ? 1 : 0;
        const cap = active + 1;
        const progress = active ? cap : out && back ? 1 : out ? .985 : .955;
        const flightPreview = renderFlightPreview(out, true, state, true) + renderFlightPreview(back, false, state, true);
        const hotelPreview = renderHotelPreview(hotel, hotel ? hotelName(hotel) : '', getNights(), true);
        const summaryPreview = out && back ? renderStepPreviewCard(5, `
          ${icon('progress-review', 20)}
          <span class="step-peek-copy"><strong>Сводка поездки</strong><small>Согласует ${esc(getProjectObj().manager)}</small></span>`) : '';
        const completed = [Boolean(out && back), Boolean(hotel) || active === 2, false];
        const steps = [
          [2, 'Билеты', false, flightPreview, 'plane'],
          [3, 'Проживание', !out || !back, hotelPreview, 'stay'],
          [5, 'Сводка', !out || !back, summaryPreview, 'review']
        ];

        const selection = state.step === 2 || state.step === 3;
        return `
          ${selection ? '<div class="selection-hero"><div class="selection-hero-panel">' : '<div class="review-journey-header">'}
          <div class="trip-heading">
            <div class="review-heading-line">
              ${renderTripTitle(state.goal || 'Командировка')}
            </div>
            <div class="trip-meta"><span>${icon('route')} <span class="trip-meta-route" title="${esc(state.origin)} – ${esc(state.dest)}">${esc(state.origin)} – ${esc(state.dest)}</span></span>
              ${renderTripDates(true, editingTrip && approvedTrip ? [approvedTrip.trip.startDay, approvedTrip.trip.endDay] : state.originalDates)}</div>
          </div>
          <div class="journey-step-shell">
            <nav class="steps-bar speed-steps" aria-label="Шаги командировки">
              ${renderJourneyFill(progress, cap)}
              ${steps.map(([stage, name, disabled, preview, glyph], i) => `
                <button class="step-card ${i <= active ? 'active' : ''}" type="button"
                  data-action="go-step" data-step="${stage}" ${i === active ? 'aria-current="step"' : ''} ${disabled ? 'disabled' : ''}
                  ${preview ? `aria-describedby="step-peek-${stage}"` : ''}>
                  <span class="sc-dot step-glyph" data-complete="${completed[i]}" aria-hidden="true">
                    ${icon('step-' + glyph + '-glyph',24)}
                    ${completed[i] ? `<span class="step-glyph-blue">${icon('step-' + glyph + '-blue',24)}</span>` : ''}
                  </span>
                  <span class="sc-label">${name}</span>
                </button>`).join('')}
            </nav>
            ${steps.map(([stage, , , preview]) => renderStepPreview(stage, preview)).join('')}
          </div>${selection ? '</div></div>' : '</div>'}`;
      }

      function getArrival(flight) {
        if (!state.hotelStop) return flight.arrMin + TAXI_MINUTES;
        const hotel = getHotel();
        return flight.arrMin + 35 + 10 + (hotel ? hotel.leaveOffset - 5 : 15);
      }

      const weekdays = ['воскресенье','понедельник','вторник','среда','четверг','пятница','суббота'];
      const dayLabel = day => tripDayText(day) + ', ' + weekdays[tripDate(day).getUTCDay()];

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
        const preview = active ? list.get(state.hoverFlightId) : null;
        const option = preview || (outbound ? getOutFlight() : getRetFlight());
        // Keep the entire timeline in the office's time zone.
        const flight = option && {...option,
          depMin: option.depMin + (outbound ? option.timeDifference : 0),
          arrMin: option.arrMin - (outbound ? 0 : option.timeDifference)
        };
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

      const airlineLogos = {'Победа': 'pobeda', 'Аэрофлот': 'aeroflot', 'ЮТэйр': 'utair', 'Nordwind': 'nordwind', 'Россия': 'rossiya'};

      function renderCarrier(airline, className) {
        const logo = airlineLogos[airline];
        return logo ? `<span class="airline-mark ${className}" data-carrier="${logo}" role="img" aria-label="${esc(airline)}"></span>`
          : icon('flight',24);
      }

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

      function renderFlightRoute(tab, from, to, showTimeline = true) {
        const active = tab === state.flightTab;
        const outbound = tab === 'out';
        const scheduled = OFFICE_FLIGHTS[state.dest]?.[tab] || (outbound ? OUTBOUND_FLIGHTS : RETURN_FLIGHTS);
        const selected = outbound ? getOutFlight() : getRetFlight();
        const options = selected && !scheduled.includes(selected)
          ? [...scheduled, selected].sort((a, b) => a.depMin - b.depMin) : scheduled;
        const isOverLimit = flight => getFlightOverage(flight) > 0;
        const expanded = state.extraFlights?.[tab] ?? Boolean(selected && isOverLimit(selected));
        const renderCard = flight => renderFlightCard(flight, tab, from, to, active, selected?.id === flight.id, isOverLimit(flight));
        const isEarly = flight => flight.depMin < 12 * 60;
        const earlier = !outbound && options.some(flight => isEarly(flight) && flight.id !== selected?.id);
        const showEarlier = Boolean(state.showEarlierReturns);
        const visible = options.filter(flight => {
          if (!showTimeline && flight.id === selected?.id) return false;
          return !earlier || showEarlier || !isEarly(flight) || flight.id === selected?.id;
        });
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
          ${showTimeline ? `<div class="timeline-card" id="timeline-card-${tab}" aria-label="План дня">${buildTimelineHTML(tab)}</div>` : ''}
          <div class="flight-list" aria-label="Доступные рейсы">
            ${earlier ? `<button type="button" class="btn-secondary earlier-flights" data-action="toggle-earlier-returns"
              aria-expanded="${showEarlier}" ${active ? '' : 'inert'}>${showEarlier ? 'Скрыть более ранние рейсы' : 'Показать более ранние рейсы'}</button>` : ''}
            ${cards}
          </div>
        </section>`;
      }

      const shortArrivalDate = new Intl.DateTimeFormat('ru', {day:'numeric', month:'short', timeZone:'UTC'});

      function renderFlightArrival(flight, departureDay, city) {
        const date = flight.nextDay && departureDay ? tripDate(Number(departureDay) + 1) : null;
        const arrivalDate = date ? `<time class="fc-arrival-date" datetime="${date.toISOString().slice(0, 10)}">${shortArrivalDate.format(date).replace(/\.$/, '')}</time>` : '';
        return `<span class="fc-end"><strong class="fc-time">${arrivalDate}${flight.arrive}</strong>
          <span class="fc-city">${flight.toAirport || airportCodes[city] || '—'}</span></span>`;
      }

      function renderFlightCard(f, tab, from, to, active, chosen, over, pickable = true) {
        const day = tab === 'out' ? state.startDay : state.endDay;
        return `<article class="flight-card ${chosen ? 'selected' : ''}" data-hover-flight="${f.id}">
          <div class="flight-card-face">
            ${renderCarrier(f.airline, 'fc-carrier')}
            <div class="fc-route">
              <span class="fc-end"><strong class="fc-time">${f.depart}</strong><span class="fc-city">${f.fromAirport || airportCodes[from] || '—'}</span></span>
              <div class="fc-duration"><span>В пути ${f.duration}</span><span class="fc-connector" aria-hidden="true"></span><span class="fc-direct">Прямой</span></div>
              ${renderFlightArrival(f, day, to)}
            </div>
            ${active ? `<span class="fc-bag">Ручная кладь ${icon('bag',24)}</span>` : ''}
          </div>
          ${pickable ? `<button type="button" class="booking-card-hit" data-action="pick-${tab}" data-id="${f.id}" ${active ? '' : 'inert'}
            aria-label="${esc(f.airline)}, ${f.number ? esc(f.number) + ', ' : ''}${f.depart}–${f.arrive}${f.nextDay && day ? ', прилёт ' + tripDayText(Number(day) + 1) : ''}${over ? ', выше лимита' : ''}, ${esc(f.bag)}" aria-pressed="${chosen}"></button>` : ''}
        </article>`;
      }

      function renderApprovalOptions({standard, extra, open, action, id, title, renderCard}) {
        const withinLimit = standard.map(renderCard).join('');
        if (!extra.length) return withinLimit;
        const isHotels = action === 'extra-hotels';
        const label = isHotels ? (open ? 'Скрыть дополнительные отели' : 'Посмотреть')
          : (open ? 'Скрыть варианты' : 'Посмотреть');
        return withinLimit + `<section class="extra-approval-options ${isHotels ? 'hotel-extra-list' : 'flight-extra-list'}" aria-labelledby="${id}-title">
          <div class="extra-approval-intro">
            <span class="extra-approval-avatar" aria-hidden="true"></span>
            <div class="extra-approval-copy">
              <h2 id="${id}-title">${standard.length ? 'Ничего не подошло?' : title}</h2>
              <p>Можешь посмотреть ещё варианты, ${isHotels ? '' : '<br>'}но их нужно дополнительно согласовать</p>
            </div>
            <button type="button" class="text-action extra-approval-toggle" data-action="${action}" aria-expanded="${Boolean(open)}" aria-controls="${id}">
              ${label}
            </button>
          </div>
          <div id="${id}"${open ? '' : ' hidden'}>${open ? extra.map(renderCard).join('') : ''}</div>
        </section>`;
      }

      function renderReviewFlightRoute(item, from, to, glyph, day) {
        return `<div class="review-flight-route">
          ${icon(glyph,24)}
          ${airlineLogos[item.airline] ? renderCarrier(item.airline, 'review-carrier') : ''}
          <span class="fc-end"><strong class="fc-time">${item.depart}</strong><span class="fc-city">${item.fromAirport || airportCodes[from] || '—'}</span></span>
          <div class="fc-duration"><span>В пути ${item.duration}</span><span class="fc-connector" aria-hidden="true"></span><span class="fc-direct">Прямой</span></div>
          ${renderFlightArrival(item, day, to)}
        </div>`;
      }

      function renderReviewBookings(changes = [], before = null, tripPage = false) {
        const out = getOutFlight();
        const back = getRetFlight();
        const hotel = getHotel();
        const date = day => `${tripDayText(day)}, ${['вс','пн','вт','ср','чт','пт','сб'][tripDate(day).getUTCDay()]}`;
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
          const route = renderReviewFlightRoute(item, from, to, glyph, day);
          return `<div class="review-flight">
            <div class="review-flight-head">${displayedDate}${tripPage
              ? tripPageEdit(2, outbound ? 'out' : 'ret', 'Изменить рейс')
              : `<button type="button" class="text-action" data-action="edit-review-flight" data-tab="${outbound ? 'out' : 'ret'}">Изменить рейс</button>`}</div>
            ${markReviewChange(route,previous,key,'route')}
          </div>`;
        };
        const hotelChange = changes.find(([name]) => name === 'Проживание');
        const oldHotel = before && getHotelById(before.dest, before.hotelId);
        const hotelChanged = hotelChange || (before && (before.hotelId ?? null) !== (hotel?.id ?? null));
        const previousHotel = hotelChanged
          ? renderHotelPreview(oldHotel, before?.hotel || hotelChange?.[1], before ? before.endDay - before.startDay : 0)
            || renderPreviousText(hotelChange?.[1])
          : '';
        const edit = step => !tripPage ? `<button class="text-action" data-action="go-step" data-step="${step}">Изменить</button>` : '';
        return `<div class="review-booking-stack">
          <section class="review-booking" aria-labelledby="review-itinerary-title">
            <div class="review-booking-card">
              <header><h2 id="review-itinerary-title">Билеты</h2></header>
              ${contextualChange(changes, 'Маршрут')}${before ? '' : contextualChange(changes, 'Даты')}
              ${contextualChange(changes, 'Цель поездки')}
              ${contextualChange(changes, 'Время встречи', value => MEETING_OPTIONS.find(option => option.id === value)?.label || value)}
              ${flight(out, state.origin, state.dest, state.startDay, 'review-out')}
              ${flight(back, state.dest, state.origin, state.endDay, 'review-back')}
            </div>

          </section>
          <section class="review-booking" aria-labelledby="review-stay-title">
            <div class="review-booking-card">
              <header><h2 id="review-stay-title">Проживание</h2>${hotel ? (tripPage ? tripPageEdit(3, '', 'Изменить') : edit(3)) : ''}</header>
              ${!hotel ? `<div class="review-stay-empty">
                ${icon('review-hotel',24)}
                ${markReviewChange('<p class="review-stay-empty-copy">Вы решили жить на улице в этой поездке</p>',previousHotel,'hotel','value',true)}
                ${tripPage ? tripPageEdit(3, '', 'Всё-таки не на улице', true) : '<button type="button" class="btn-secondary" data-action="go-step" data-step="3">Всё-таки не на улице</button>'}
              </div>` : `<div class="review-stay">
                <img src="./assets/${esc(hotel.photo)}" alt="">
                <div class="review-stay-information">
                  <div>${markReviewChange(`<strong>${esc(hotelName(hotel))}</strong>`,previousHotel,'hotel','value',true)}
                    ${hotel.address ? `<span class="trip-stay-meta"><span class="trip-stay-pin" aria-hidden="true"></span><span>${formatHotelAddress(`${state.dest}, ${hotel.address}`)}</span></span>` : ''}
                    ${getDestObj().office ? `<span class="trip-stay-meta trip-stay-commute">${icon(hotel.commuteMode === 'transport' ? 'transport' : 'walk')} <span>${esc(hotel.commuteFull.replace(/^≈/, ''))}</span></span>` : ''}
                    <span class="trip-stay-room">${esc(hotel.roomType || (hotel.id === 'alt' ? 'Студия' : 'Стандартный номер'))}</span>
                  </div>
                  <div class="review-stay-dates">
                    <div>${markReviewChange(`<strong>${tripDayText(state.startDay)}</strong>`,before && before.startDay !== state.startDay ? renderPreviousText(tripDayText(before.startDay)) : '', 'hotel-check-in', 'value', true)}<span>Заезд с ${hotel.checkIn || '14:00'}</span></div>
                    <div>${markReviewChange(`<strong>${tripDayText(state.endDay)}</strong>`,before && before.endDay !== state.endDay ? renderPreviousText(tripDayText(before.endDay)) : '', 'hotel-check-out', 'value', true)}<span>Выезд до ${hotel.checkOut || '12:00'}</span></div>
                  </div>
                </div>
              </div>`}
              ${contextualChange(changes, 'Заезд в отель перед встречей')}
            </div>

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
        const assistantSlot = `<div id="review-assistant-slot">${renderReviewAssistant()}</div>`;
        return `<section class="review-finish${showReason ? ' with-reason' : ''}" aria-label="Сводка поездки">
          ${renderReviewBookings(changes, editingTrip ? approvedTrip.trip : null)}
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
            ${assistantSlot}
          </div>` : `<footer class="review-footer"><div class="review-total-group">
            <div id="review-total-assistant">${assistantSlot}</div>
          </div></footer>`}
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
    "Если билет или отель превышает лимит, можно объяснить выбор при согласовании.",
    "Авиабилеты по России",
    "Лимит проверяется отдельно для каждого направления.",
    "Отели в Казани и регионах",
    "Лимит зависит от города и числа ночей.",
    "Отели в Москве и Петербурге",
    "Для Москвы и Петербурга действует отдельный лимит.",
    "Суточные",
    "Суточные рассчитываются по дням поездки."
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
        dialog.classList.remove('trip-page-dialog', 'trip-documents-dialog', 'trip-history-dialog', 'trip-dialog-centered', 'trip-pill-morphing', 'trip-sent-dialog', 'booking-picker-dialog', 'booking-picker-hotels');
        dialog.removeAttribute('tabindex');
        dialog.innerHTML = `<button class="dialog-close" type="button" data-action="close-dialog" aria-label="Закрыть"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></button>
          <h2 id="help-title">${title}</h2>${content}`;
        if (show && !dialog.open) dialog.showModal();
        return dialog;
      }

      function renderHotelFeatures(hotel) {
        const byTransport = hotel.commuteMode === 'transport';
        const commuteMinutes = Number(hotel.commuteFull.match(/\d+/)?.[0]);
        const longerTrip = byTransport || commuteMinutes > 10;
        return `<ul class="hc-features">
          ${getDestObj().office ? `<li class="${longerTrip ? 'hc-transit' : 'hc-walk'}">${icon(byTransport ? 'transport' : 'walk')} <span>${esc(hotel.commuteFull)}</span></li>` : ''}
          ${hotel.breakfast ? `<li>${icon('breakfast')} <span>Завтрак</span></li>` : ''}
        </ul>`;
      }

      function renderHotelCard(hotel) {
        const selected = state.hotelId === hotel.id;
        const total = getHotelTotal(hotel);
        const excess = Math.max(0, total - getHotelLimitTotal());
        const inspected = state.hotelInspectId === hotel.id;
        return `<article class="hotel-card${selected ? ' selected' : ''}${inspected ? ' inspected' : ''}" data-hotel-id="${hotel.id}">
          <img class="hc-photo" src="./assets/${hotel.photo}" width="442" height="232" alt="" loading="lazy">
          <div class="hc-details">
            <div class="hc-top"><h2 class="hc-name">${esc(hotelName(hotel))}</h2>
              ${hotel.rating ? `<span class="hc-rating" aria-label="Оценка ${hotel.rating} из 10">${hotel.rating}</span>` : ''}
            </div>
            ${renderHotelFeatures(hotel)}
          </div>
          <button type="button" class="booking-card-hit" data-action="pick-hotel" data-id="${hotel.id}"
            aria-label="${esc(hotelName(hotel))}${excess ? ', выше лимита' : ''}" aria-pressed="${selected}"></button>
        </article>`;
      }

      const hotelFilters = [
        ['all','Все',() => true],
        ['breakfast','С завтраком',hotel => hotel.breakfast],
        ['near','До офиса меньше 10 минут',hotel => hotel.leaveOffset < 15]
      ];

      function filteredHotels(hotels) {
        const filter = hotelFilters.find(([id]) => state.hotelFilter === id) || hotelFilters[0];
        return hotels.filter(filter[2]);
      }

      function renderStep3(inPicker = false) {
        const hotels = getAvailableHotels();
        const hasMap = hotels.some(hotel => hotel.coordinates);
        const collapsed = hasMap && state.hotelMapCollapsed;
        const selected = inPicker ? getHotel() : null;
        const shown = filteredHotels(hotels).filter(hotel => hotel.id !== selected?.id);
        const standard = shown.filter(hotel => !hotelNeedsApproval(hotel));
        const extra = shown.filter(hotelNeedsApproval);
        return `
          <div class="hotels-layout${hasMap ? ' has-map' : ''}${collapsed ? ' map-collapsed' : ''}">
          <div class="hotel-scroll-column">
            <div class="hotel-search-tools">
              ${selected ? `<div class="hotel-pinned-choice" data-hotel-id="${selected.id}">
                <img src="./assets/${esc(selected.photo)}" width="56" height="48" alt="">
                <span class="picker-choice-label">Выбранный отель</span>
                <div class="hotel-pinned-details">
                  <strong>${esc(hotelName(selected))}</strong>
                  ${renderHotelFeatures(selected)}
                </div>
              </div>` : ''}
              <div class="hotel-filters" aria-label="Фильтры отелей">${hotelFilters.filter(([id]) => id !== 'near' || getDestObj().office).map(([id,label]) =>
                `<button type="button" class="chip ${state.hotelFilter === id ? 'active' : ''}" data-action="hotel-filter" data-id="${id}" aria-pressed="${state.hotelFilter === id}">${label}</button>`).join('')}</div>
            </div>
            <section class="hotel-list" aria-label="Отели в ${esc(getDestObj().locative)}">
              ${shown.length ? renderApprovalOptions({standard, extra,
                open: state.extraHotels,
                action: 'extra-hotels', id: 'hotel-extra-options', title: 'Нет отелей в лимите', renderCard: renderHotelCard}) : '<p class="hotel-empty">По этому фильтру отелей нет</p>'}
            </section>
            <div class="hotel-skip-footer"><button type="button" class="btn-secondary hotel-skip" data-action="skip-hotel">Отель не нужен</button></div>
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
        if (shell.closest('.booking-picker-dialog')) return;
        const rect = shell.getBoundingClientRect();
        const hotelList = shell.parentElement.querySelector('.hotel-list');
        const listTop = matchMedia('(min-width:741px)').matches ? hotelList?.getBoundingClientRect().top : rect.top;
        const mapTop = Math.max(rect.top, listTop ?? rect.top);
        const normalTop = Math.min(mapTop + scrollY, window.innerHeight - 224);
        const workspace = shell.closest('.selection-workspace');
        const dockTop = Number(workspace.dataset.controlsTop) || 24;
        const top = Math.max(24, Math.min(normalTop, Math.max(mapTop, Math.min(dockTop, window.innerHeight - 224))));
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
          ? `Карта ${getDestObj().genitive} с офисом Т-Банка${collapsed ? '' : ' и отелями'}`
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
        const root = bookingPicker?.dialog.open ? bookingPicker.dialog : document;
        const card = root.querySelector(`[data-hotel-id="${id}"]`);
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
          const office = OFFICE_LOCATIONS[state.dest];
          const coordinates = getAvailableHotels().map(hotel => hotel.coordinates);
          if (office) coordinates.push(office.coordinates);
          const bounds = L.latLngBounds(coordinates);
          const map = L.map(slot, {
            scrollWheelZoom:false, zoomAnimationThreshold:8, minZoom:11, maxZoom:19, zoomSnap:.5,
            maxBounds: state.dest === 'Казань' ? [[55.71,49.05],[55.87,49.24]] : bounds.pad(3), maxBoundsViscosity:.8
          });
          map.zoomControl.setPosition('bottomright');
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

        hotelMap.hotels = filteredHotels(getAvailableHotels()).filter(hotel =>
          hotel.coordinates && (state.extraHotels || !hotelNeedsApproval(hotel)));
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
              html:`<span class="map-price ${over ? 'over' : 'in'}${selected ? ' selected' : ''}">${isCluster ? `<span class="map-cluster-count" aria-hidden="true">${hotels.length}</span>` : '<span class="hotel-pin-dot" aria-hidden="true"></span>'}</span>`,
              iconSize:[32,32], iconAnchor:[16,32], tooltipAnchor:[0,-32]
            })
          }).addTo(map);
          const element = marker.getElement();
          element.setAttribute('aria-label', isCluster ? `${hotels.length} ${hotels.length <= 4 ? 'отеля' : 'отелей'}` : hotelName(first));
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
        const editingFlight = onFlights && state.reviewFlightEdit !== null;
        const offerHotel = onFlights && !editingFlight;
        const ready = onFlights ? getOutFlight() && getRetFlight()
          && (!editingFlight || state.reviewFlightEdit === 'selected') : getHotel();
        const action = offerHotel ? 'go-step-3' : 'go-step-5';
        const label = editingFlight ? 'Вернуться к сводке' : offerHotel ? 'Перейти к отелям' : 'Перейти к сводке';
        const key = onFlights ? [state.outFlightId, state.retFlightId].join(':') : state.hotelId;
        return `
          ${ready ? `<div class="trip-continuation${offerHotel ? ' has-hotel-skip' : ''}" data-avatar-mood="${onFlights ? 'neutral' : 'happy'}" data-assistant-key="${esc(action + ':' + (key || ''))}">
            <span class="trip-avatar" aria-hidden="true"></span>
            <div class="trip-assistant">
              <p class="trip-assistant-message" role="status">${editingFlight ? 'Рейс выбран. Можно вернуться к сводке' : onFlights ? 'Билеты выбраны. Можете их проверить и&nbsp;перейти к&nbsp;отелям' : 'Отель выбран. Можно проверить поездку.'}</p>
              ${offerHotel ? '<div class="assistant-trip-options"><button type="button" class="btn-secondary" data-action="skip-hotel">Отель не нужен</button>' : ''}
              <button type="button" class="btn-primary" data-action="${action}">
                ${label}
              </button>
              ${offerHotel ? '</div>' : ''}
            </div>
          </div>` : ''}
          ${editingTrip ? '<div class="trip-edit-cancel"><button type="button" class="btn-secondary" data-action="cancel-trip-edit">Отменить редактирование</button></div>' : ''}
        `;
      }

      const approvalAvatars = new Map();
      let selectionClick = null;

      function rememberSelectionClick(event, target) {
        const card = target.closest('.flight-card,.hotel-card');
        if (!event.detail || !card) {
          selectionClick = null;
          return;
        }
        const rect = card.getBoundingClientRect();
        selectionClick = {id:target.dataset.id, x:(event.clientX - rect.left) / rect.width,
          y:(event.clientY - rect.top) / rect.height};
      }

      function syncTripAvatar(app) {
        const panel = app.querySelector('.trip-continuation');
        const target = state.step === 5 ? '.review-booking-stack'
          : state.step === 2 ? '.flight-route[data-active="true"] .flight-card.selected'
          : '.hotel-card.selected';
        const anchor = panel && (app.querySelector(target) || app.querySelector('.journey-step-shell'));
        const click = anchor && selectionClick?.id === (anchor.dataset.hoverFlight || anchor.dataset.hotelId) ? selectionClick : null;
        window.tripAssistant.sync(panel, anchor, click);

        syncApprovalAvatars(app);
      }

      function syncApprovalAvatars(root) {
        for (const [element, mounted] of approvalAvatars) {
          if (element.isConnected) continue;
          mounted.unmount();
          approvalAvatars.delete(element);
        }
        for (const element of root.querySelectorAll('.extra-approval-avatar')) {
          if (!approvalAvatars.has(element) && window.mountTripAvatar) {
            approvalAvatars.set(element, window.mountTripAvatar(element, {sad: true}));
          }
        }
      }

      function renderHistoryFlight(trip, tab, fallback) {
        const outbound = tab === 'out';
        const flights = outbound ? OUTBOUND_FLIGHT_BY_ID : RETURN_FLIGHT_BY_ID;
        const flight = flights.get(trip?.[outbound ? 'outFlightId' : 'retFlightId']);
        if (!flight) return esc(fallback || 'Рейс не выбран');
        const from = outbound ? trip.origin : trip.dest;
        const to = outbound ? trip.dest : trip.origin;
        const day = trip[outbound ? 'startDay' : 'endDay'];
        return `<div class="trip-history-flight">
          ${day ? `<span class="trip-history-date">${tripDayText(day)}</span>` : ''}
          ${renderReviewFlightRoute(flight, from, to, outbound ? 'review-out' : 'review-back', day)}
        </div>`;
      }

      function renderHistoryHotel(trip, fallback) {
        const hotel = trip && getHotelById(trip.dest, trip.hotelId);
        if (!hotel) return esc(fallback || 'Без проживания');
        const room = hotel.roomType || (hotel.id === 'alt' ? 'Студия' : 'Стандартный номер');
        return `<div class="trip-history-hotel">
          <img src="./assets/${esc(hotel.photo)}" width="72" height="72" alt="">
          <div>
            <strong>${esc(trip.hotel || hotel.name)}</strong>
            ${hotel.address ? `<span>${formatHotelAddress(hotel.address)}</span>` : ''}
            <span>${esc(room)}</span>
          </div>
        </div>`;
      }

      function renderApprovalChanges(entry, previous) {
        const changes = new Map((entry.changes || []).map(([field,from,to]) => [field,{from,to}]));
        const directions = [
          ['out', 'Рейс туда', 'Изменён рейс туда', 'review-out'],
          ['ret', 'Рейс обратно', 'Изменён рейс обратно', 'review-back']
        ];
        const items = directions.flatMap(([tab,field,label,glyph]) => {
          const change = changes.get(field);
          if (!change) return [];
          return [{label, glyph, from:renderHistoryFlight(previous, tab, change.from),
            to:renderHistoryFlight(entry.trip, tab, change.to)}];
        });
        if (changes.has('Проживание')) {
          const {from,to} = changes.get('Проживание');
          items.push({label:'Изменено проживание', glyph:'review-hotel',
            from:renderHistoryHotel(previous, from), to:renderHistoryHotel(entry.trip, to)});
        }
        if (changes.has('Даты')) {
          const {from,to} = changes.get('Даты');
          items.unshift({label:'Изменены даты поездки', glyph:'date', from:esc(from), to:esc(to)});
        }
        return items.map(({label,glyph,from,to}) => `<details class="trip-history-change" data-change="${entry.sentAt}-${glyph}">
          <summary>${icon(glyph,20)}<span>${label}</span>${ICON.chevron}</summary>
          <div class="trip-history-comparison">
            <div class="trip-history-old" role="group" aria-label="Старый вариант">${from}</div>
            <div class="trip-history-new" role="group" aria-label="Новый вариант">${to}</div>
          </div>
        </details>`).join('');
      }

      function approvalHistoryEvents(entry) {
        const row = (at, glyph, done, title, caption, extra = '') => {
          const text = `<span class="trip-status-text"><strong>${title}</strong><span>${caption}</span></span>`;
          const rowContent = `<span class="trip-status-icon${done ? ' done' : ''}">${icon(glyph,24)}</span>${text}`;
          if (!extra) return {at, content:`<div class="trip-status-row">${rowContent}</div>`};
          return {at, content:`<details class="trip-status-check-details" ${state.statusChecksOpen ? 'open' : ''}>
            <summary class="trip-status-row">${rowContent}<span class="trip-history-chevron">${ICON.chevron}</span></summary>
            ${extra}
          </details>`};
        };
        const timed = (person, at) => `${esc(person)} · ${historyClock.format(at)}`;
        const bookedAt = entry.bookedAt ?? entry.acceptedAt ?? entry.sentAt;
        if (entry.directExchange) {
          return [row(bookedAt, 'status-paid', true, 'Замена оформлена без повторного согласования',
            timed(entry.submittedBy, bookedAt))];
        }
        const approved = entry.result === 'approved';
        const edited = entry.changes.length > 0;
        const created = row(entry.sentAt, 'status-created', true, edited ? 'Изменения внесены в заявку' : 'Заявка создана',
          timed(entry.submittedBy, entry.sentAt));
        if (entry.result === 'withdrawn') {
          const at = entry.withdrawnAt ?? entry.sentAt;
          return [created, row(at, 'status-awaiting', false, 'Заявка отозвана', timed(entry.submittedBy, at))];
        }
        const approvalAt = approved ? entry.acceptedAt ?? entry.sentAt : entry.sentAt;
        const approvalCaption = approved ? timed(entry.manager, approvalAt) :
          esc(entry.manager) + ' · ' + (entry.reviewAt > entry.sentAt ? 'В следующий рабочий день' : 'Занимает примерно 2 часа');
        const {flightOver, hotelOver} = entry.trip.overrun;
        const checks = [
          ...(edited ? ['Повторное согласование поездки'] : flightOver || hotelOver ? ['Согласование командировки'] : []),
          ...(flightOver ? ['Согласование превышения лимита на билеты'] : []),
          ...(hotelOver ? ['Согласование превышения лимита на проживание'] : [])
        ];
        const checkList = checks.length > 1
          ? `<ul class="trip-status-checks${approved ? ' done' : ''}">${checks.map(text => `<li>${approved ? ICON.check : '<i aria-hidden="true"></i>'}${text}</li>`).join('')}</ul>`
          : '';
        return [
          created,
          row(approvalAt, approved ? 'status-approved' : 'status-awaiting', approved,
            approved ? (edited ? 'Изменения согласованы' : 'Поездка согласована') : (edited ? 'Ожидаем повторное согласование' : 'Ожидаем согласование'),
            approvalCaption, checkList),
          row(bookedAt, approved ? 'status-paid' : 'status-booking', approved,
            approved ? (edited ? 'Бронирования обновлены' : (entry.trip.hotelId ? 'Билеты и проживание оплачены' : 'Билеты оплачены')) : (edited ? 'Обновление бронирований' : 'Бронирование и оплата'),
            approved ? timed('Автоматически', bookedAt) : 'Автоматически после согласования')
        ];
      }

      function tripPageEdit(step, tab, label, secondary = false) {
        const record = currentApproval;
        if (!record || record.ownerId !== employee.id) return '';
        return `<button type="button" class="${secondary ? 'btn-secondary' : 'text-action'}" data-action="edit-trip-booking"
          data-step="${step}" data-tab="${tab}">${label}</button>`;
      }

      function renderStep4() {
        const record = currentApproval;
        const completed = record.result === 'approved';
        const pending = record.changes.length ? 'Ожидаем повторное согласование' : 'Ожидаем согласование';
        const status = completed ? (record.directExchange ? 'Бронирования обновлены'
          : record.trip.hotelId ? 'Билеты и проживание оплачены' : 'Билеты оплачены') : pending;
        const draft = tripPageDraft();
        return `<section class="trip-page" aria-labelledby="trip-page-title">
          <header class="trip-page-intro">
            ${renderTripTitle(state.goal || 'Командировка','trip-page-title',record.ownerId === employee.id)}
            <div class="trip-meta"><span>${icon('route')} ${esc(record.trip.origin)} – ${esc(record.trip.dest)}</span>
              ${renderTripDates(record.ownerId === employee.id, [record.trip.startDay, record.trip.endDay])}</div>
            <nav class="trip-page-actions" aria-label="Командировка">
              <button type="button" class="trip-page-pill" data-action="trip-history" aria-haspopup="dialog">
                ${icon(completed ? 'status-paid' : 'status-awaiting',24)}
                <span aria-live="polite">${status}</span>${ICON.chevron}
              </button>
              ${approvedTrip ? `<button type="button" class="trip-page-pill" data-action="trip-documents" aria-haspopup="dialog">
                <img class="ui-icon trip-documents-icon" src="./assets/trip-documents-icon.png" width="24" height="24" alt=""><span>Документики</span>${ICON.chevron}</button>` : ''}
            </nav>
          </header>
          ${renderReviewBookings(draft.count ? draft.changes : [], draft.count ? record.trip : null, true)}
          ${draft.count ? renderTripPageDraft(draft.count,draft.trip) : ''}
        </section>`;
      }

      function tripHistoryContent() {
        const record = currentApproval;
        const entries = [...new Map([...approvalHistory, approvedTrip, record].filter(Boolean)
          .map(entry => [entry.sentAt,entry])).values()].sort((a,b) => a.sentAt - b.sentAt);
        let previousApprovedTrip;
        const events = entries.flatMap(entry => {
          const content = renderApprovalChanges(entry, previousApprovedTrip);
          if (entry.result === 'approved') previousApprovedTrip = entry.trip;
          const rows = approvalHistoryEvents(entry);
          return content ? [{at:entry.sentAt, content}, ...rows] : rows;
        }).sort((a,b) => a.at - b.at);
        const groups = new Map();
        for (const {at,content} of events) {
          const key = historyDayKey.format(at);
          if (!groups.has(key)) groups.set(key, {label:historyDay.format(at), rows:[]});
          groups.get(key).rows.push(content);
        }
        return `<div class="trip-page-history">${[...groups.values()].map(({label,rows}) =>
          `<section class="trip-history-day" aria-label="${label}">
            <h3>${label}</h3>${rows.join('')}
          </section>`).join('')}</div>`;
      }

      function tripDocumentsContent() {
        const trip = approvedTrip.trip;
        const groups = [
          ['Билеты', [['Маршрутная квитанция туда', 'review-out'], ['Маршрутная квитанция обратно', 'review-back']]],
          ...(trip.hotelId ? [['Проживание', [['Подтверждение бронирования отеля', 'step-stay-blue']]]] : []),
          ['Для отчётности', [['Приказ о командировке', 'trip-report'], ['Документы об оплате', 'trip-report']]]
        ];
        return `<div class="trip-document-groups">${groups.map(([group,items]) => `<section class="trip-document-group">
          <h3>${group}</h3>
          <ul class="trip-document-list">${items.map(([name,glyph]) => `<li>
            <span class="trip-document-glyph" style="--document-glyph:url('./assets/${glyph}.svg')" aria-hidden="true"></span>
            <span class="trip-document-name"><strong>${name}</strong></span>
            <button type="button" class="trip-document-download" aria-disabled="true" aria-label="Скачать ${name}"><span class="trip-download-icon" aria-hidden="true"></span></button>
          </li>`).join('')}</ul>
        </section>`).join('')}</div>
        <button type="button" class="btn-secondary trip-download-all" aria-disabled="true"><span class="trip-download-icon" aria-hidden="true"></span>Скачать все документы</button>`;
      }

      function openTripPageDialog(type, trigger) {
        const history = type === 'trip-history';
        const dialog = openDialog(history ? 'История командировки' : 'Документики',
          history ? tripHistoryContent() : tripDocumentsContent(), false);
        dialog.classList.add('trip-page-dialog');
        dialog.classList.toggle('trip-history-dialog', history);
        dialog.classList.toggle('trip-documents-dialog', !history);
        let updateHistoryHeader;
        if (history) {
          const header = document.createElement('header');
          header.className = 'trip-history-header';
          header.append(dialog.querySelector('#help-title'), dialog.querySelector('.dialog-close'));
          dialog.prepend(header);
          updateHistoryHeader = () => header.toggleAttribute('data-scrolled', dialog.scrollTop > 0);
          dialog.addEventListener('scroll', updateHistoryHeader, {passive:true});
        }
        revealTripDialog(dialog, trigger);
        if (history) {
          dialog.scrollTop = 0;
          updateHistoryHeader();
        }
        dialog.addEventListener('close', () => {
          if (updateHistoryHeader) dialog.removeEventListener('scroll', updateHistoryHeader);
          document.querySelector(`.trip-page [data-action="${type}"]`)?.focus({preventScroll:true});
        }, {once:true});
      }

      function layoutTripDialog(dialog, animate = false) {
        if (!dialog?.matches('[open]:is(.trip-history-dialog,.trip-documents-dialog)')) return;
        const pinnedTop = Number.parseFloat(dialog.style.getPropertyValue('--trip-dialog-top')) || 16;
        const height = dialog.offsetHeight;
        const center = height > innerHeight * .65
          || pinnedTop + height > innerHeight - 16;
        if (center === dialog.classList.contains('trip-dialog-centered')) return;
        const from = dialog.getBoundingClientRect().top;
        dialog.classList.toggle('trip-dialog-centered', center);
        if (animate && !motionPreference.matches && !dialog.classList.contains('trip-pill-morphing')) {
          const offset = from - dialog.getBoundingClientRect().top;
          if (Math.abs(offset) > 1) dialog.animate([{transform:`translateY(${offset}px)`},{transform:'none'}],
            {duration:230,easing:'cubic-bezier(.22,.75,.22,1)'});
        }
      }

      document.addEventListener('toggle', event => {
        if (event.target.matches?.('.trip-status-check-details,.trip-history-change')) {
          layoutTripDialog(event.target.closest('dialog'), true);
        }
      }, true);
      window.addEventListener('resize', () => layoutTripDialog(document.getElementById('help-dialog')));

      function morphTripPill(dialog, trigger, source, destination) {
        const left = Math.min(source.left, destination.left);
        const top = Math.min(source.top, destination.top);
        const right = Math.max(source.right, destination.right);
        const bottom = Math.max(source.bottom, destination.bottom);
        const shape = (rect, bounds, radius) =>
          `inset(${rect.top - bounds.top}px ${bounds.right - rect.right}px ${bounds.bottom - rect.bottom}px ${rect.left - bounds.left}px round ${radius}px)`;
        const shellBounds = {left, top, right, bottom};
        const corner = parseFloat(getComputedStyle(dialog).borderRadius);
        const surface = document.createElement('div');
        surface.className = 'trip-pill-morph';
        surface.setAttribute('aria-hidden', 'true');
        Object.assign(surface.style, {
          left:`${left}px`, top:`${top}px`, width:`${right - left}px`, height:`${bottom - top}px`
        });

        const label = document.createElement('span');
        label.className = 'trip-pill-morph-label';
        label.append(...Array.from(trigger.children, child => child.cloneNode(true)));
        Object.assign(label.style, {
          left:`${source.left - left}px`, top:`${source.top - top}px`,
          width:`${source.width}px`, height:`${source.height}px`
        });
        surface.append(label);

        const contents = Array.from(dialog.children);
        dialog.classList.add('trip-pill-morphing');
        dialog.append(surface);

        const duration = 300;
        const easing = 'cubic-bezier(.22,.75,.22,1)';
        const opening = surface.animate([
          {clipPath:shape(source, shellBounds, source.height / 2)},
          {clipPath:shape(destination, shellBounds, corner)}
        ], {duration,easing,fill:'both'});
        const labelFade = label.animate([{opacity:1},{opacity:0}], {duration:100,fill:'both'});
        const contentAnimations = contents.flatMap(child => {
          const bounds = child.getBoundingClientRect();
          return [
            child.animate([
              {clipPath:shape(source, bounds, source.height / 2)},
              {clipPath:shape(destination, bounds, corner)}
            ], {duration,easing,fill:'both'}),
            child.animate([{opacity:0},{opacity:1}], {delay:80,duration:190,easing:'ease-out',fill:'both'})
          ];
        });
        const cleanup = () => {
          if (!surface.isConnected) return;
          dialog.removeEventListener('close', cleanup);
          dialog.classList.remove('trip-pill-morphing');
          surface.remove();
          [opening,labelFade,...contentAnimations].forEach(animation => animation.cancel());
        };
        dialog.addEventListener('close', cleanup, {once:true});
        opening.finished.then(cleanup, cleanup);
        return opening;
      }

      function revealTripDialog(dialog, trigger, fromPill = true) {
        const source = trigger.getBoundingClientRect();
        if (fromPill) dialog.style.setProperty('--trip-dialog-top', `${Math.max(16, source.top)}px`);
        dialog.showModal();
        layoutTripDialog(dialog);
        dialog.addEventListener('close', () => dialog.style.removeProperty('--trip-dialog-top'), {once:true});
        if (motionPreference.matches) return;
        const destination = dialog.getBoundingClientRect();
        if (fromPill) return morphTripPill(dialog, trigger, source, destination);
        return dialog.animate([{opacity:0},{opacity:1}], {duration:180,easing:'cubic-bezier(.22,.75,.22,1)'});
      }

      let bookingPicker = null;

      function refreshBookingPicker(initializeMap = true) {
        const {dialog, step, tab} = bookingPicker;
        const content = dialog.querySelector('.booking-picker-content');
        const scroll = content.querySelector('.hotel-list,.booking-flight-options')?.scrollTop || 0;
        if (step === 2) {
          const [from,to] = tab === 'out' ? [state.origin,state.dest] : [state.dest,state.origin];
          const selected = tab === 'out' ? getOutFlight() : getRetFlight();
          const pinned = selected ? `<div class="flight-pinned-choice">
            <span class="picker-choice-label">Выбранный рейс</span>
            ${renderFlightCard(selected, tab, from, to, true, true, false, false)}
          </div>` : '';
          content.innerHTML = `<div class="flight-module booking-flight-module">${pinned}
            <div class="booking-flight-options">${renderFlightRoute(tab, from, to, false)}</div>
          </div>`;
          content.querySelector('.booking-flight-options').scrollTop = scroll;
        } else {
          content.innerHTML = renderStep3(true);
          content.querySelector('.hotel-list').scrollTop = scroll;
          if (initializeMap) updateHotelMap(content);
        }
        if (initializeMap) syncApprovalAvatars(content);
      }

      function openBookingPicker(trigger) {
        const step = Number(trigger.dataset.step);
        const tab = trigger.dataset.tab;
        const dialog = openDialog(step === 2 ? (tab === 'out' ? 'Изменить рейс туда' : 'Изменить рейс обратно') : 'Изменить проживание',
          '<div class="booking-picker-content selection-workspace"></div>', false);
        const previous = {
          flightTab:state.flightTab, showEarlierReturns:state.showEarlierReturns, extraFlights:state.extraFlights,
          hotelFilter:state.hotelFilter, extraHotels:state.extraHotels, hotelMapCollapsed:state.hotelMapCollapsed, hotelInspectId:state.hotelInspectId
        };
        const picker = {dialog, step, tab, choice:undefined};
        bookingPicker = picker;
        if (step === 2) {
          state.flightTab = tab;
          state.showEarlierReturns = false;
          state.extraFlights = {[tab]:false};
        } else {
          state.hotelMapCollapsed = false;
          state.hotelFilter = 'all';
          state.extraHotels = false;
        }
        dialog.classList.add('trip-page-dialog','booking-picker-dialog');
        dialog.classList.toggle('booking-picker-hotels', step === 3);
        refreshBookingPicker(false);
        const motion = revealTripDialog(dialog, trigger, false);
        const hydratePicker = () => {
          if (!dialog.open || bookingPicker !== picker) return;
          if (step === 3) updateHotelMap(dialog);
          syncApprovalAvatars(dialog);
        };
        if (motion) motion.finished.then(hydratePicker, () => {});
        else hydratePicker();
        dialog.addEventListener('close', () => {
          if (bookingPicker !== picker) return;
          const {choice} = picker;
          bookingPicker = null;
          Object.assign(state, previous);
          dialog.querySelector('.booking-picker-content')?.replaceChildren();
          syncApprovalAvatars(document.getElementById('app'));
          updateHotelMap(document.getElementById('app'));
          if (choice !== undefined) applyBookingChoice(step, tab, choice);
          if (state.step === 4) {
            document.querySelector(`.trip-page [data-action="edit-trip-booking"][data-step="${step}"][data-tab="${tab}"]`)?.focus({preventScroll:true});
          }
        }, {once:true});
      }

      function applyBookingChoice(step, tab, id) {
        const field = step === 3 ? 'hotelId' : tab === 'out' ? 'outFlightId' : 'retFlightId';
        if (state[field] === id || currentApproval?.ownerId !== employee.id) return;
        state[field] = id;
        if (!state.hotelId) state.hotelStop = false;
        state.reasonError = false;
        render();
      }

      function tripPageDraft() {
        const baseline = currentApproval.trip;
        const trip = snapshot();
        const changes = tripChanges(baseline, trip);
        const count = changes.filter(([field]) => ['Рейс туда','Рейс обратно','Проживание','Даты'].includes(field)).length;
        return {trip, changes, count};
      }

      function renderTripPageDraft(count, trip) {
        const amount = ['','одно изменение','два изменения','три изменения','четыре изменения'][count];
        const text = `Внесено ${amount}, можете внести ещё`;
        const needReason = trip.overrun.hasOver && !currentApproval.trip.overrun?.hasOver;
        return `<footer class="trip-page-draft">
          ${needReason ? `<textarea id="reason-textarea" class="reason-area" rows="2" placeholder="Причина превышения лимита"
            aria-label="Причина превышения лимита" aria-invalid="${state.reasonError}">${esc(state.reason)}</textarea>` : ''}
          <div class="trip-continuation is-inline" data-avatar-mood="neutral" data-assistant-key="trip-page-draft-${count}">
            <span class="trip-avatar" aria-hidden="true"></span>
            <div class="trip-assistant">
              <p class="trip-assistant-message" role="status">${text}</p>
              <div class="review-assistant-actions">
                <button class="btn-secondary" type="button" data-action="discard-trip-page-draft">Отменить правки</button>
                <button class="btn-primary" type="button" data-action="submit-trip-page-draft">На повторное согласование</button>
              </div>
            </div>
          </div>
        </footer>`;
      }

      function handleBookingPickerAction(action, target) {
        if (!bookingPicker?.dialog.open || !bookingPicker.dialog.contains(target)) return false;
        const picker = bookingPicker;
        if (action === 'pick-out' || action === 'pick-ret' || action === 'pick-hotel' || action === 'skip-hotel') {
          picker.choice = action === 'skip-hotel' ? null : target.dataset.id;
          picker.dialog.close();
        } else if (action === 'toggle-earlier-returns') {
          state.showEarlierReturns = !state.showEarlierReturns;
          refreshBookingPicker();
        } else if (action === 'extra-flights' || action === 'extra-hotels' || action === 'hotel-filter') {
          if (action === 'extra-flights') state.extraFlights[picker.tab] = target.getAttribute('aria-expanded') !== 'true';
          if (action === 'extra-hotels') state.extraHotels = target.getAttribute('aria-expanded') !== 'true';
          if (action === 'hotel-filter') state.hotelFilter = target.dataset.id;
          refreshBookingPicker();
        } else return false;
        return true;
      }

      function showTripSubmitted(button, event, exchange) {
        const rect = button.getBoundingClientRect();
        const pointer = event.detail > 0;
        const x = pointer ? event.clientX : rect.x + rect.width / 2;
        const y = pointer ? event.clientY : rect.y + rect.height / 2;
        const record = currentApproval;
        const title = exchange ? exchange.title : record.changes.length
          ? 'Изменения отправлены на согласование' : 'Заявка отправлена на согласование';
        const timing = record.reviewAt > record.sentAt
          ? 'рассмотрит заявку в следующий рабочий день' : 'обычно согласует за 2 часа';
        const dialog = openDialog(title, `<p class="trip-sent-caption">${exchange ? 'Бронирования и документы обновлены.'
          : record.changes.length ? 'Ваши текущие бронирования остаются в силе. Обновим их автоматически после согласования изменений.'
          : `${esc(record.manager)} ${timing}.<br>Затем автоматически забронируем и оплатим поездку.`}</p>
          <button type="button" class="btn-secondary" data-action="view-trip-page">${exchange || record.changes.length ? 'Понятно' : 'Перейти к моей командировочке'}</button>`, false);
        dialog.classList.add('trip-sent-dialog');
        const panel = document.createElement('section');
        panel.className = 'trip-sent-panel';
        panel.append(...dialog.children);
        panel.querySelector('.dialog-close').remove();
        panel.insertAdjacentHTML('afterbegin',`<div class="trip-sent-portrait trip-continuation is-inline status-assistant"
          data-assistant-key="sent" data-avatar-mood="confirmation"><span class="trip-avatar" aria-hidden="true"></span></div>`);
        const wave = document.createElement('div');
        wave.className = 'trip-sent-wave';
        wave.setAttribute('aria-hidden','true');
        dialog.append(wave, panel);
        dialog.addEventListener('close', () => {
          window.tripAssistant.capture();
          state.step = 4;
          window.scrollTo({top:0, behavior:'instant'});
          render();
          if (!exchange && !record.changes.length && !motionPreference.matches) {
            document.querySelectorAll('.trip-page-intro > *, .trip-page .review-booking').forEach((item, index) => {
              item.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'translateY(0)'}],
                {duration:230, delay:index * 42, fill:'backwards', easing:'cubic-bezier(.22,.75,.22,1)'});
            });
          }
          if (currentApproval?.result === 'pending') resolveApproval(Date.now() + 3500);
          document.querySelector('.trip-page-pill')?.focus({preventScroll:true});
        }, {once:true});
        window.tripAssistant.sync(null, null);
        dialog.showModal();
        const mountPortrait = () => {
          if (dialog.open && dialog.contains(panel)) window.tripAssistant.sync(panel.querySelector('.trip-continuation'), null);
        };
        if (motionPreference.matches) {
          mountPortrait();
        } else {
          const viewport = dialog.getBoundingClientRect();
          const originX = x - viewport.left;
          const originY = y - viewport.top;
          const radius = Math.hypot(Math.max(originX, viewport.width - originX), Math.max(originY, viewport.height - originY));
          const diameter = radius * 2.15;
          wave.style.left = `${originX}px`;
          wave.style.top = `${originY}px`;
          const fullScale = diameter / wave.offsetWidth;
          const expand = fraction => `translate(-50%, -50%) scale(${fraction * fullScale})`;
          wave.animate([
            {transform:expand(24 / diameter),opacity:1},
            {transform:expand(.24),opacity:1,offset:.34},
            {transform:expand(.72),opacity:.65,offset:.72},
            {transform:expand(1),opacity:0}
          ], {duration:640,easing:'ease-out'});
          panel.animate([{opacity:0},{opacity:1}],
            {duration:290,delay:260,fill:'backwards',easing:'cubic-bezier(.22,.75,.22,1)'});
          requestAnimationFrame(() => requestAnimationFrame(mountPortrait));
        }
      }

      function saveTripSubmission(trip, exchange, baseline = editingTrip ? approvedTrip.trip : null) {
        const changes = baseline ? tripChanges(baseline, trip) : [];
        if (editingTrip && !changes.length) return false;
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
        state.approvalComplete = Boolean(exchange);
        state.statusDetailsOpen = false;
        state.statusChecksOpen = true;
        return true;
      }

      function withdrawPendingTrip() {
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

      function closeTimePicker(restoreFocus = false, updateHome = true) {
        if (!timePicker) return;
        const {element, anchor, dispose} = timePicker;
        timePicker = null;
        dispose();
        element.remove();
        anchor.setAttribute('aria-expanded', 'false');
        anchor.removeAttribute('aria-controls');
        anchor.classList.remove('open');
        if (anchor.dataset.timeAnchor === 'home') {
          homeTimePrompt = false;
          if (updateHome) syncHomeHero();
        }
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
          closeTimePicker(false, false);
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

      function springFrames(stiffness, damping) {
        const points = [0];
        let value = 0;
        let velocity = 0;
        const step = 1 / 240;
        for (let frame = 0; frame < 42; frame++) {
          for (let sub = 0; sub < 4; sub++) {
            velocity += (stiffness * (1 - value) - damping * velocity) * step;
            value += velocity * step;
          }
          points.push(value);
        }
        points[points.length - 1] = 1;
        return points;
      }

      const letterSpring = springFrames(420, 26);
      const widthSpring = springFrames(320, 30);
      const homeTitle = () => state.goal || TRIP_TITLES[state.dest] || 'Командировка';

      function revealHomeTitle(hero, caption) {
        const {element, intro, name} = hero;
        const introCaption = element.querySelector('.home-intro-caption');
        const glow = element.querySelector('.home-title-glow');
        const fade = [{opacity:1, filter:'blur(0px)'}, {opacity:0, filter:'blur(4px)'}];
        const captionReveal = [
          {opacity:0, maskSize:'0% 100%'},
          {opacity:1, maskSize:'76% 100%', offset:.43},
          {opacity:1, maskSize:'225% 100%'}
        ];
        const titleWidth = name.offsetWidth;
        const cloudPosition = (progress, scale) =>
          `translateX(${Math.round(titleWidth * progress)}px) translateX(-50%) scale(${scale})`;
        const timing = {duration:510, easing:'linear', fill:'backwards'};
        return [
          intro.animate(fade, {duration:165, easing:'ease-out'}),
          introCaption.animate(fade, {duration:165, easing:'ease-out'}),
          glow.animate([
            {opacity:0, transform:cloudPosition(-.04, .72)},
            {opacity:.85, transform:cloudPosition(.13, .92), offset:.26},
            {opacity:.72, transform:cloudPosition(.65, 1.04), offset:.66},
            {opacity:0, transform:cloudPosition(1, 1.12)}
          ], {duration:600, delay:110, easing:'linear'}),
          name.animate([
            {maskPosition:'100% 50%'},
            {maskPosition:'0% 50%'}
          ], {...timing, delay:145}),
          caption.animate(captionReveal, {...timing, duration:440, delay:245}),
          element.querySelector('.home-edit-title').animate(
            [{opacity:0}, {opacity:1}], {duration:170, delay:455, fill:'backwards'}
          )
        ];
      }

      function syncHomeHero() {
        if (state.step !== 1 || !homeHero?.element.isConnected) return;
        const hero = homeHero;
        const ready = isStep1Complete() && !homeTimePrompt;
        const wasReady = hero.ready;
        hero.ready = ready;
        hero.element.toggleAttribute('data-trip-ready', ready);
        hero.intro.setAttribute('aria-hidden', String(ready));
        hero.heading.setAttribute('aria-hidden', String(!ready));
        hero.heading.inert = !ready;
        hero.element.querySelector('.home-intro-caption').setAttribute('aria-hidden', String(ready));
        const caption = hero.element.querySelector('.home-trip-caption');
        caption.setAttribute('aria-hidden', String(!ready));
        if (ready && !hero.titleText.isContentEditable && hero.titleText.textContent !== homeTitle()) {
          hero.titleText.textContent = homeTitle();
        }
        if (ready === wasReady) return;
        hero.revealAnimations?.forEach(animation => animation.cancel());
        if (!motionPreference.matches) {
          hero.intro.querySelector('.home-roll-slot').getAnimations({subtree:true}).forEach(animation => {
            if (ready && animation.playState === 'running') animation.pause();
            if (!ready && animation.playState === 'paused') animation.play();
          });
        }
        if (!ready || motionPreference.matches) return;
        hero.revealAnimations = revealHomeTitle(hero, caption);
        const card = document.querySelector('.start-cta-wrap');
        if (card) hero.revealAnimations.push(card.animate([
          {opacity:0, transform:'scale(.98,.82)', clipPath:'inset(0 42% 72% 42% round 16px)'},
          {opacity:1, transform:'none', clipPath:'inset(0 0 0 0 round 16px)'}
        ], {duration:420, easing:'cubic-bezier(.22,.75,.22,1)'}));
      }

      const boundTitleEditors = new WeakSet();

      function bindTripTitleEditor(frame, getTitle, saveTitle) {
        if (!frame || boundTitleEditors.has(frame)) return;
        const edit = frame.querySelector('.home-edit-title');
        if (!edit) return;
        boundTitleEditors.add(frame);
        const name = frame.querySelector('.home-trip-name');
        const titleText = name.querySelector('.home-trip-title-text');
        const placeholder = name.querySelector('.home-trip-placeholder');
        const titleLimit = 40;
        const titleCharacters = new Intl.Segmenter('ru');
        let acceptedTitle = '';
        let lastTitleSelection = [0, 0];
        let titleShake;

        function setTitleSelection(start, end = start) {
          const content = titleText.firstChild || titleText;
          const range = document.createRange();
          if (!titleText.textContent && placeholder.firstChild) {
            range.setStart(placeholder.firstChild, 0);
            range.setEnd(placeholder.firstChild, 1);
            const inset = range.getBoundingClientRect().left - titleText.getBoundingClientRect().left;
            titleText.style.setProperty('--home-caret-inset', `${Math.max(0, inset)}px`);
          }
          range.setStart(content, start);
          range.setEnd(content, end);
          const selection = window.getSelection();
          selection.removeAllRanges();
          selection.addRange(range);
        }

        function captureTitleSelection() {
          const selection = window.getSelection();
          if (!selection.rangeCount || !titleText.contains(selection.anchorNode) ||
              !titleText.contains(selection.focusNode)) return;
          const active = selection.getRangeAt(0);
          const before = document.createRange();
          before.selectNodeContents(titleText);
          before.setEnd(active.startContainer, active.startOffset);
          const start = before.toString().length;
          lastTitleSelection = [start, start + active.toString().length];
        }

        function enforceTitleLimit() {
          if (!titleText.isContentEditable) return;
          const typed = titleText.textContent;
          const value = typed.replace(/[\r\n\t]+/g, ' ');
          if (value !== typed) {
            titleText.textContent = value;
            setTitleSelection(value.length);
          }
          const range = document.createRange();
          range.selectNodeContents(titleText);
          const fits = range.getBoundingClientRect().width <= titleText.clientWidth + 1;
          if (fits && [...titleCharacters.segment(value)].length <= titleLimit) {
            acceptedTitle = value;
            if (!value) {
              titleText.textContent = '';
              setTitleSelection(0);
            }
            return;
          }
          titleText.textContent = acceptedTitle;
          setTitleSelection(...lastTitleSelection.map(offset => Math.min(offset, acceptedTitle.length)));
          if (motionPreference.matches) return;
          titleShake?.cancel();
          titleShake = name.animate([0, 5, -5, 3, -2, 0].map(x => ({
            transform:`translateX(${x}px)`
          })), {duration:245, easing:'ease-out'});
        }

        function finishTitleEdit(save, focus = false) {
          if (!titleText.isContentEditable) return;
          const value = titleText.textContent.trim();
          if (save && value) saveTitle(value);
          titleShake?.cancel();
          name.removeAttribute('data-editing');
          titleText.removeAttribute('contenteditable');
          titleText.removeAttribute('role');
          titleText.removeAttribute('aria-label');
          titleText.textContent = getTitle();
          placeholder.textContent = '';
          edit.setAttribute('aria-label', 'Изменить название поездки');
          edit.innerHTML = icon('edit',16);
          if (focus) edit.focus({preventScroll:true});
          else if (document.activeElement === edit || document.activeElement === titleText) {
            document.activeElement.blur();
          }
        }

        edit.addEventListener('pointerdown', event => {
          if (titleText.isContentEditable) event.preventDefault();
        });
        edit.addEventListener('click', event => {
          if (titleText.isContentEditable) {
            finishTitleEdit(true, event.detail === 0);
            return;
          }
          placeholder.textContent = getTitle();
          titleText.textContent = acceptedTitle = '';
          lastTitleSelection = [0, 0];
          name.setAttribute('data-editing', '');
          titleText.setAttribute('contenteditable', 'plaintext-only');
          titleText.setAttribute('role', 'textbox');
          titleText.setAttribute('aria-label', 'Название поездки');
          edit.setAttribute('aria-label', 'Сохранить название поездки');
          edit.innerHTML = '<span class="home-title-check" aria-hidden="true"></span>';
          titleText.focus({preventScroll:true});
          setTitleSelection(0);
        });
        titleText.addEventListener('keydown', event => {
          if (event.isComposing || (event.key !== 'Enter' && event.key !== 'Escape')) return;
          event.preventDefault();
          event.stopPropagation();
          finishTitleEdit(event.key === 'Enter', true);
        });
        titleText.addEventListener('beforeinput', event => {
          if (event.inputType === 'insertParagraph' || event.inputType === 'insertLineBreak') {
            event.preventDefault();
            finishTitleEdit(true, true);
          } else if (!event.isComposing) {
            captureTitleSelection();
          }
        });
        titleText.addEventListener('input', event => {
          if (!event.isComposing) enforceTitleLimit();
        });
        titleText.addEventListener('compositionend', enforceTitleLimit);
        titleText.addEventListener('blur', event => {
          if (event.relatedTarget !== edit) finishTitleEdit(true);
        });
        edit.addEventListener('blur', event => {
          if (event.relatedTarget !== titleText) finishTitleEdit(true);
        });
      }

      function startHero(element) {
        if (homeHero?.element === element) {
          syncHomeHero();
          return;
        }
        const intro = element.querySelector('.home-intro-heading');
        const heading = element.querySelector('.home-trip-heading');
        const name = element.querySelector('.home-trip-name');
        const titleText = name.querySelector('.home-trip-title-text');
        const slot = element.querySelector('.home-roll-slot');
        let word;
        let index = 0;
        let widthAnimation;
        let timer;

        function roll(text, initial = false) {
          const previous = word;
          word = document.createElement('span');
          word.className = 'home-roll-word';
          for (const letter of text) {
            const glyph = document.createElement('span');
            glyph.textContent = letter;
            word.append(glyph);
          }
          slot.append(word);
          const targetWidth = word.getBoundingClientRect().width;
          const startWidth = slot.getBoundingClientRect().width;
          widthAnimation?.cancel();
          slot.style.width = `${targetWidth}px`;
          if (initial || motionPreference.matches) {
            previous?.remove();
            return;
          }
          widthAnimation = slot.animate(widthSpring.map(value => ({
            width:`${startWidth + (targetWidth - startWidth) * value}px`
          })), {duration:700, easing:'linear'});
          const fadeDuration = 150;
          const sweepDuration = 115;
          const sweepWidth = Math.max(startWidth, targetWidth);
          function animateWord(row, outgoing) {
            const rowWidth = row.offsetWidth;
            return [...row.children].map(glyph => {
              const x = glyph.offsetLeft + glyph.offsetWidth / 2;
              const position = x / rowWidth;
              const arch = 4 * position * (1 - position);
              const frames = letterSpring.map((value, frame) => {
                const displacement = outgoing ? -value : 1 - value;
                const time = frame * 700 / (letterSpring.length - 1);
                const progress = Math.min(1, time / (outgoing ? fadeDuration : 190));
                const fade = progress * progress * (3 - 2 * progress);
                return {
                  transform:`translateY(${displacement * (19 + 21 * arch)}%) rotate(${displacement * (1 - 2 * position) * -12}deg)`,
                  opacity:outgoing ? 1 - fade : fade,
                  filter:`blur(${(outgoing ? fade : 1 - fade) * 4}px)`
                };
              });
              const delay = x / sweepWidth * sweepDuration + (outgoing ? 0 : fadeDuration + 16);
              return glyph.animate(frames, {duration:700, delay, fill:'both'});
            });
          }
          animateWord(word, false);
          Promise.allSettled(animateWord(previous, true).map(animation => animation.finished)).then(() => previous.remove());
        }

        bindTripTitleEditor(name.parentElement, homeTitle, value => { state.goal = value; });
        homeHero = {element, intro, heading, name, titleText, ready:false, stop:() => clearInterval(timer)};
        roll(HERO_PHRASES[index], true);
        document.fonts.ready.then(() => {
          if (word.isConnected) slot.style.width = `${word.getBoundingClientRect().width}px`;
        });
        timer = setInterval(() => {
          if (homeHero.ready || motionPreference.matches) return;
          index = (index + 1) % HERO_PHRASES.length;
          roll(HERO_PHRASES[index]);
        }, 2400);
        syncHomeHero();
      }

      let chromeFrame = 0;
      const titleMeasure = document.createElement('canvas').getContext('2d');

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
        const compactGap = 24;
        const innerWidth = panelWidth - 2 * padding;
        const title = hero.querySelector('.home-trip-name');
        const titleText = title.querySelector('.home-trip-title-text').textContent || state.goal;
        const titleStyle = getComputedStyle(title);
        titleMeasure.font = `${titleStyle.fontWeight} 48px ${titleStyle.fontFamily}`;
        const titleWidthAt48 = titleMeasure.measureText(titleText).width;
        const titleControls = hero.querySelector('.home-edit-title') ? 44 : 0;
        const fullFont = narrow ? 31 : Math.min(48, Math.max(31, window.innerWidth * .04));
        const compactFont = fullFont - (narrow ? 10 : 16);
        const headingWidth = (width, font) => Math.min(
          width - Math.max(310, width * .42) - compactGap,
          Math.max(width * .36, titleWidthAt48 * font / 48 + titleControls + 4)
        );
        const fullHeading = narrow ? box.width : headingWidth(box.width, fullFont);
        const compactHeading = narrow ? innerWidth : headingWidth(innerWidth, compactFont);
        const fullBarX = narrow ? 0 : fullHeading + compactGap;
        const compactBarX = panelInset + padding + (narrow ? 0 : compactHeading + compactGap);
        const barLeft = interpolate(fullBarX, compactBarX);
        const barRight = interpolate(box.width, box.width - panelInset - padding);
        const fullBarY = narrow ? 69 : 12;
        const fullBarHeight = 57;
        const fullHeight = narrow ? fullBarY + fullBarHeight : 81;
        const compactBarY = narrow ? 60 : padding;
        const compactBarHeight = narrow ? 44 : 52;
        const compactHeight = compactBarY + compactBarHeight + padding;
        const compactTop = gap;
        const controlsTop = compactTop + compactHeight + gap;
        const set = (name,value) => workspace.style.setProperty('--' + name, value + 'px');

        hero.toggleAttribute('data-compact', blend === 1);
        workspace.dataset.controlsTop = controlsTop;
        set('selection-controls-top', controlsTop);
        set('hero-reserved-height', fullHeight);
        set('selection-hero-top', compactTop);
        set('hero-frame-inset', interpolate(0,panelInset));
        set('hero-frame-height', interpolate(fullHeight,compactHeight));
        set('hero-heading-left', interpolate(0,panelInset + padding));
        set('hero-heading-top', interpolate(0,padding));
        const availableHeading = interpolate(fullHeading, compactHeading);
        set('hero-heading-width', availableHeading);
        set('hero-title-font', Math.min(interpolate(fullFont, compactFont),
          (availableHeading - titleControls - 4) * 48 / Math.max(1, titleWidthAt48)));
        set('hero-bar-left', barLeft);
        set('hero-bar-top', interpolate(fullBarY,compactBarY));
        set('hero-bar-width', Math.max(0, barRight - barLeft));
        set('hero-bar-height', interpolate(fullBarHeight,compactBarHeight));
        const controls = workspace.querySelector('.flight-direction-dock, .hotel-search-tools');
        const controlGap = controls ? parseFloat(getComputedStyle(controls).marginBottom) || 0 : 0;
        set('flight-timeline-top', controlsTop + (controls?.offsetHeight || 0) + controlGap);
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
        if (next === 5 && !getHotel()) state.hotelStop = false;
        const changingStep = next !== state.step;
        if (next !== 2) state.reviewFlightEdit = null;
        if (editingTrip && changingStep && next <= 3) visitedEditSections = true;
        const hasAssistant = window.tripAssistant.capture();
        if (changingStep) {
          selectionClick = null;
        }
        if (hasAssistant || next === 5) window.scrollTo({top: 0, behavior: 'instant'});
        if (next === 3) enterStep3();
        else {
          state.step = next;
          state.openPopover = null;
          state.infoTip = null;
        }
        render();
        if (!hasAssistant && next !== 5) {
          window.scrollTo({top: 0, behavior: motionPreference.matches ? 'instant' : 'smooth'});
        }
      }

      function render() {
        window.tripAssistant.capture();
        cancelFlightPreview();
        if (state.step !== 5) {
          clearTimeout(reviewReasonTimer);
          reviewReasonPending = false;
        }
        setJourneyTarget = null;
        stopJourneyProgress();
        stopJourneyProgress = () => {};
        closeTimePicker();
        if (state.step !== 1) {
          homeHero?.stop();
          homeHero = null;
        }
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
          const previousHero = homeHero?.element;
          app.innerHTML = (editingTrip
            ? '<div class="edit-home-return"><button type="button" class="text-action" data-action="cancel-trip-edit">Отменить редактирование</button></div>'
            : '') + renderStep1();
          syncTripAvatar(app);
          updateHotelMap(app);
          if (previousHero) app.querySelector('.hero-copy').replaceWith(previousHero);
          startHero(app.querySelector('.hero-copy'));
          bindInputs();
          restoreFocus();
          return;
        }

        if (state.step === 4) {
          const currentChecks = app.querySelector('.trip-status-check-details');
          if (currentChecks) state.statusChecksOpen = currentChecks.open;
          app.innerHTML = renderStep4();
          updateReviewChangeLabels();
          syncTripAvatar(app);
          bindInputs();
          if (!bookingPicker?.dialog.open) updateHotelMap(app);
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
        bindCalendar();
        bindTripTitleEditor(document.querySelector('.journey-title-editor'), () => state.goal || 'Командировка', value => {
          state.goal = value;
          queueSelectionChrome();
          if (state.step === 4 && currentApproval?.ownerId === employee.id) {
            currentApproval.trip.goal = value;
            rememberApproval();
          }
        });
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
            if (state.step === 5) scheduleReviewApproval(850);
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
        for (const selector of ['.trip-heading', '.journey-step-shell']) {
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

      let lastFlightPointer = null;
      let directionSwitchPointer = null;
      const flightPreviewDelay = 250;
      let flightPreviewTimer;
      let flightPreviewTarget = null;
      let flightPreviewActive = false;

      function cancelFlightPreview() {
        clearTimeout(flightPreviewTimer);
        flightPreviewTarget = null;
        flightPreviewActive = false;
        state.hoverFlightId = null;
      }

      function flightPreviewId(card) {
        const tab = card?.closest('[data-flight-route]')?.dataset.flightRoute;
        return state.step === 2 && tab === state.flightTab ? card.dataset.hoverFlight : null;
      }

      function scheduleFlightPreview(card, keyboard = false) {
        const id = flightPreviewId(card);
        if (!keyboard && id === flightPreviewTarget) return;
        clearTimeout(flightPreviewTimer);
        flightPreviewTarget = id;

        if (keyboard) {
          flightPreviewActive = false;
          previewFlight(id);
          return;
        }
        // Once the pointer pauses on a flight, keep comparisons immediate across the list.
        if (id && flightPreviewActive) {
          previewFlight(id);
          return;
        }
        if (!id && !flightPreviewActive && !state.hoverFlightId) return;
        flightPreviewTimer = setTimeout(() => {
          if (id && (!card.isConnected || flightPreviewId(card) !== id)) {
            flightPreviewTarget = null;
            return;
          }
          flightPreviewActive = Boolean(id);
          previewFlight(id);
        }, flightPreviewDelay);
      }

      function activateFlightRoute(tab, focus = false) {
        if (state.flightTab === tab) return;
        directionSwitchPointer = lastFlightPointer;
        selectionClick = null;
        closeTimePicker();
        state.timelineCollapsed[state.flightTab] = true;
        state.timelineCollapsed[tab] = true;
        state.flightTab = tab;
        cancelFlightPreview();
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

      function previewFlight(id) {
        const selected = state.flightTab === 'out' ? state.outFlightId : state.retFlightId;
        const nextId = id === selected ? null : id;
        if (state.step !== 2 || nextId === state.hoverFlightId) return;
        state.hoverFlightId = nextId;
        const container = document.getElementById('timeline-card-' + state.flightTab);
        if (!container) return;
        const template = document.createElement('template');
        template.innerHTML = buildTimelineHTML(state.flightTab);
        updateRenderedChildren(container, template.content);

        if (motionPreference.matches) return;
        const flightTime = container.querySelector('.seg-flight-time');
        if (!flightTime) return;
        flightTime.getAnimations().forEach(animation => animation.cancel());
        flightTime.animate([{opacity:.55}, {opacity:1}], {duration:180, easing:'ease-out'});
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
        if (directionSwitchPointer) {
          if (Math.hypot(event.clientX - directionSwitchPointer.x,event.clientY - directionSwitchPointer.y) < 6) return;
          directionSwitchPointer = null;
        }
        const route = event.target.closest('.flight-route[data-active="false"]');
        const activeRoute = route?.parentElement.querySelector('.flight-route[data-active="true"]');
        if (!route || window.tripAssistant.blocksDirectionHover(event, activeRoute) || event.pointerType !== 'mouse' || !directionHover.matches || motionPreference.matches) {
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
        if (e.pointerType === 'mouse') lastFlightPointer = {x:e.clientX,y:e.clientY};
        if (window.tripAssistant.blocksHover(e)) {
          clearDirectionPreview();
          scheduleFlightPreview(null);
          return;
        }
        updateDirectionPreview(e);
        if (e.pointerType !== 'touch') scheduleFlightPreview(e.target.closest('[data-hover-flight]'));
      });
      document.addEventListener('focusin', e => {
        if (e.target.matches(':focus-visible')) scheduleFlightPreview(e.target.closest('[data-hover-flight]'), true);
      });
      document.addEventListener('pointerout', e => {
        const inactiveRoute = e.target.closest('.flight-route[data-active="false"]');
        if (inactiveRoute && !inactiveRoute.contains(e.relatedTarget)) clearDirectionPreview();
        if (e.target.closest('[data-hover-flight]') && !e.relatedTarget?.closest?.('[data-hover-flight]')) {
          scheduleFlightPreview(null);
        }
      });
      document.addEventListener('focusout', e => {
        if (e.target.matches(':focus-visible') && e.target.closest('[data-hover-flight]') && !e.relatedTarget?.closest?.('[data-hover-flight]')) {
          scheduleFlightPreview(document.querySelector('[data-hover-flight]:hover'));
        }
      });

      document.addEventListener('keydown', e => {
        if (e.key === 'ArrowDown' && e.target.matches('.step-card[aria-describedby]')) {
          const preview = document.getElementById(e.target.getAttribute('aria-describedby'));
          const card = preview?.querySelector('button');
          if (card && getComputedStyle(preview).visibility === 'visible') {
            e.preventDefault();
            card.focus({preventScroll:true});
          }
        }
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
        state.reviewFlightEdit = null;
        state.originalDates = null;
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
        if (editDialog.matches?.('#help-dialog.trip-page-dialog[open]')) {
          const bounds = editDialog.getBoundingClientRect();
          if (e.clientX < bounds.left || e.clientX > bounds.right || e.clientY < bounds.top || e.clientY > bounds.bottom) {
            editDialog.close();
            return;
          }
        }
        const history = e.target.closest('.trip-history, .trip-status-check-details, .trip-history-change');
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
        if (handleBookingPickerAction(action, target)) return;

        if (action === 'help') {
          const [title, body, ...items] = HELP[target.dataset.id];
          const rows = items.filter((_, i) => i % 2 === 0).map((heading,i) =>
            `<div><strong>${esc(heading)}</strong><p>${esc(items[i * 2 + 1])}</p></div>`).join('');
          openDialog(esc(title), '<p class="help-intro">' + esc(body) + '</p><div class="help-rows">' + rows + '</div>');
        } else if (action === 'close-dialog') {
          document.getElementById('help-dialog').close();
        } else if (action === 'trip-history' || action === 'trip-documents') {
          if (action === 'trip-history' || approvedTrip) openTripPageDialog(action, target);
        } else if (action === 'discard-trip-page-draft' && state.step === 4) {
          restoreTrip(currentApproval.trip);
          render();
        } else if (action === 'submit-trip-page-draft' && state.step === 4 && currentApproval?.ownerId === employee.id) {
          const {trip,count} = tripPageDraft();
          if (!count) return;
          if (trip.overrun.hasOver && !currentApproval.trip.overrun?.hasOver && !state.reason.trim()) {
            state.reasonError = true;
            const area = document.getElementById('reason-textarea');
            area?.setAttribute('aria-invalid','true');
            area?.focus();
            return;
          }
          const baseline = currentApproval.trip;
          if (currentApproval.result === 'pending') {
            withdrawPendingTrip();
            restoreTrip(trip);
          }
          editingTrip = canEditApprovedTrip(currentApproval);
          if (!saveTripSubmission(trip, null, baseline)) return;
          showTripSubmitted(target, e, null);
        } else if (action === 'view-trip-page') {
          document.getElementById('help-dialog').close();
        } else if (action === 'edit-trip-booking' && currentApproval?.ownerId === employee.id) {
          openBookingPicker(target);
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
        } else if (action === 'pick-dest') {
          if (state.dest !== target.dataset.val) {
            clearTripSelections();
            state.goal = '';
          }
          state.dest = target.dataset.val;
          state.searchError.dest = false;
          stepHomePopover(!state.startDay || !state.endDay ? 'dates' : getDestObj().office ? 'time' : null, fromHomePopover);
        } else if (action === 'cal-month') {
          changeCalendarMonth(target.closest('.cal-pop'), Number(target.dataset.direction), target);
        } else if (action === 'cal-day') {
          selectCalendarDay(Number(target.dataset.day));
          paintCalendar(target.closest('.cal-pop'));
        } else if (action === 'cancel-review-dates') {
          state.dateDraft = null;
          state.openPopover = null;
          render();
          document.querySelector('[data-pop="review-dates"]')?.focus({preventScroll:true});
        } else if (action === 'save-dates') {
          const [start, end] = state.dateDraft ?? [];
          if (!start || !end) return;
          if (state.openPopover === 'review-dates') {
            if (state.step !== 4 && (start !== state.startDay || end !== state.endDay)) {
              state.originalDates ??= [state.startDay, state.endDay];
            }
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
          state.goal = homeTitle();
          state.step = 2;
          state.flightTab = 'out';
          selectionClick = null;
          render();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else if (action === 'go-step') {
          const next = Number(target.getAttribute('data-step'));
          if ((state.step === 4 && next !== 1) || (next > 1 && !isStep1Complete())) return;
          if (next >= 3 && (!getOutFlight() || !getRetFlight())) return;
          if (next === 2 && target.dataset.tab) {
            state.flightTab = target.dataset.tab;
            state.timelineCollapsed[state.flightTab] = true;
          }
          navigateJourneyStep(next);
        } else if (action === 'edit-review-flight' && state.step === 5) {
          state.flightTab = target.dataset.tab;
          state.timelineCollapsed[state.flightTab] = true;
          state.reviewFlightEdit = 'picking';
          navigateJourneyStep(2);
        } else if (action === 'go-step-2') {
          navigateJourneyStep(2);
        } else if (action === 'go-step-3') {
          if (getOutFlight() && getRetFlight()) navigateJourneyStep(3);
        } else if (action === 'go-step-5' || action === 'skip-hotel') {
          if (!getOutFlight() || !getRetFlight()) return;
          if (action === 'skip-hotel') {
            state.hotelId = state.hotelInspectId = null;
            state.reasonError = false;
          }
          navigateJourneyStep(5);
        } else if (action === 'flight-tab') {
          activateFlightRoute(target.dataset.tab);
        } else if (action === 'pick-out' || action === 'pick-ret') {
          const outbound = action === 'pick-out';
          rememberSelectionClick(e, target);
          state[outbound ? 'outFlightId' : 'retFlightId'] = target.dataset.id;
          if (state.reviewFlightEdit !== null) state.reviewFlightEdit = 'selected';
          cancelFlightPreview();
          state.reasonError = false;
          if (outbound && !getRetFlight()) activateFlightRoute('ret', true);
          else if (!outbound && !getOutFlight()) activateFlightRoute('out', true);
          else refreshFlightScreen();
          window.tripAssistant.reanchor();
        } else if (action === 'pick-hotel') {
          rememberSelectionClick(e, target);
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
          if (state.step !== 5 || document.querySelector('#help-dialog.trip-sent-dialog[open]') || (approvedTrip && !editingTrip) || !getOutFlight() || !getRetFlight()) return;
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
          if (!saveTripSubmission(trip, exchange)) return;
          showTripSubmitted(target, e, exchange);
        } else if (action === 'new-trip') {
          clearTimeout(approvalTimer);
          state = createInitialState();
          selectionClick = null;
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
