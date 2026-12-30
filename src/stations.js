// All the UN content of the game, in English and Turkish

export const stations = [
  {
    x: 0, z: -10.2,
    title: { en: 'The Speaker\'s Rostrum', tr: 'Konuşmacı Kürsüsü' },
    text: {
      en: 'During the General Debate every September, heads of state and government address the Assembly from this rostrum. All 193 Member States get their turn to speak.',
      tr: 'Her yıl Eylül ayında yapılan Genel Görüşmeler sırasında devlet ve hükümet başkanları Genel Kurul\'a bu kürsüden seslenir. 193 üye devletin her biri sırası gelince söz alır.'
    }
  },
  {
    x: 5.6, z: -13,
    title: { en: 'President of the General Assembly', tr: 'Genel Kurul Başkanı' },
    text: {
      en: 'The President of the General Assembly sits at the top of the rostrum and chairs the meetings. A new President is elected every year, and the post rotates among five regional groups. The Secretary-General also sits up here.',
      tr: 'Genel Kurul Başkanı kürsünün en üstünde oturur ve toplantıları yönetir. Her yıl yeni bir Başkan seçilir ve görev beş bölgesel grup arasında sırayla döner. Genel Sekreter de burada oturur.'
    }
  },
  {
    x: 0, z: -0.6,
    title: { en: 'The Delegations', tr: 'Delegasyonlar' },
    text: {
      en: 'The delegations of the 193 Member States sit here. Every country has one vote, whatever its size. Most decisions need a simple majority, but "important questions", such as the budget or admitting new members, need a two-thirds majority.',
      tr: '193 üye devletin delegasyonları burada oturur. Büyüklüğü ne olursa olsun her ülkenin bir oyu vardır. Kararların çoğu basit çoğunlukla alınır; ancak bütçe ya da yeni üye kabulü gibi "önemli konular" için üçte iki çoğunluk gerekir.'
    }
  },
  {
    x: -10, z: -15,
    title: { en: 'Interpretation Booths', tr: 'Tercüme Kabinleri' },
    text: {
      en: 'High up in the walls are the interpretation booths. Interpreters translate every speech live into the six official languages of the UN: Arabic, Chinese, English, French, Russian and Spanish.',
      tr: 'Duvarların yukarısında tercüme kabinleri bulunur. Tercümanlar her konuşmayı canlı olarak BM\'nin altı resmî diline çevirir: Arapça, Çince, İngilizce, Fransızca, Rusça ve İspanyolca.'
    }
  },
  {
    x: -5.6, z: -13,
    title: { en: 'The UN Emblem', tr: 'BM Amblemi' },
    text: {
      en: 'The UN emblem shows a map of the world as seen from above the North Pole, surrounded by two olive branches, a symbol of peace.',
      tr: 'BM amblemi, Kuzey Kutbu\'nun üzerinden bakıldığında görülen bir dünya haritasını ve onu çevreleyen iki zeytin dalını gösterir. Zeytin dalı barışın sembolüdür.'
    }
  }
]


// boards that hang on the curved wall (angle = where on the circle)
export const boards = [
  // --- the six main organs of the UN (left side) ---
  {
    angle: -0.45, color: '#1f5fa8',
    title: { en: 'General Assembly', tr: 'Genel Kurul' },
    text: {
      en: 'The main deliberative body of the UN. All 193 Member States are represented, each with one vote. It discusses global issues, approves the UN budget and elects the non-permanent members of the Security Council.',
      tr: 'BM\'nin ana müzakere organıdır. 193 üye devletin tamamı temsil edilir ve her birinin bir oyu vardır. Küresel sorunları tartışır, BM bütçesini onaylar ve Güvenlik Konseyi\'nin geçici üyelerini seçer.'
    }
  },
  {
    angle: -0.67, color: '#1f5fa8',
    title: { en: 'Security Council', tr: 'Güvenlik Konseyi' },
    text: {
      en: 'Responsible for international peace and security. It has 15 members: 5 permanent members with veto power (China, France, Russia, the United Kingdom and the United States) and 10 members elected for two-year terms. Its decisions are binding on all Member States.',
      tr: 'Uluslararası barış ve güvenlikten sorumludur. 15 üyesi vardır: veto yetkisine sahip 5 daimi üye (Çin, Fransa, Rusya, Birleşik Krallık ve ABD) ve iki yıllığına seçilen 10 üye. Kararları tüm üye devletler için bağlayıcıdır.'
    }
  },
  {
    angle: -0.89, color: '#1f5fa8',
    title: { en: 'ECOSOC', tr: 'Ekonomik ve Sosyal Konsey' },
    text: {
      en: 'The Economic and Social Council coordinates the UN\'s economic, social and environmental work. It has 54 members, elected by the General Assembly for three-year terms.',
      tr: 'Ekonomik ve Sosyal Konsey, BM\'nin ekonomik, sosyal ve çevresel çalışmalarını koordine eder. Genel Kurul tarafından üç yıllığına seçilen 54 üyesi vardır.'
    }
  },
  {
    angle: -1.11, color: '#1f5fa8',
    title: { en: 'Secretariat', tr: 'Sekretarya' },
    text: {
      en: 'The Secretariat carries out the UN\'s day-to-day work. It is led by the Secretary-General, who is appointed by the General Assembly on the recommendation of the Security Council for a five-year, renewable term.',
      tr: 'Sekretarya, BM\'nin günlük işlerini yürütür. Başında, Güvenlik Konseyi\'nin tavsiyesi üzerine Genel Kurul tarafından beş yıllık ve yenilenebilir bir dönem için atanan Genel Sekreter bulunur.'
    }
  },
  {
    angle: -1.33, color: '#1f5fa8',
    title: { en: 'International Court of Justice', tr: 'Uluslararası Adalet Divanı' },
    text: {
      en: 'Based in The Hague (Netherlands), the Court settles legal disputes between states and gives advisory opinions. It has 15 judges elected for nine-year terms. It is the only main organ not located in New York.',
      tr: 'Lahey\'de (Hollanda) bulunan Divan, devletler arasındaki hukuki uyuşmazlıkları çözer ve danışma görüşleri verir. Dokuz yıllığına seçilen 15 yargıcı vardır. Ana organlar arasında New York\'ta bulunmayan tek organdır.'
    }
  },
  {
    angle: -1.55, color: '#1f5fa8',
    title: { en: 'Trusteeship Council', tr: 'Vesayet Konseyi' },
    text: {
      en: 'Created to supervise trust territories on their way to self-government or independence. Its work was completed when Palau, the last trust territory, became independent in 1994, and the Council suspended its operations.',
      tr: 'Vesayet altındaki toprakların özyönetime ya da bağımsızlığa geçişini denetlemek için kuruldu. Son vesayet bölgesi Palau 1994\'te bağımsız olunca görevini tamamladı ve faaliyetlerini askıya aldı.'
    }
  },

  // --- UN programmes and agencies (right side) ---
  {
    angle: 0.45, color: '#2a8c7e',
    title: { en: 'UNICEF', tr: 'UNICEF' },
    text: {
      en: 'UNICEF, the UN Children\'s Fund, works in more than 190 countries and territories to protect children\'s rights, health, education and safety.',
      tr: 'UNICEF (BM Çocuklara Yardım Fonu), çocukların haklarını, sağlığını, eğitimini ve güvenliğini korumak için 190\'dan fazla ülke ve bölgede çalışır.'
    }
  },
  {
    angle: 0.67, color: '#2a8c7e',
    title: { en: 'WHO', tr: 'DSÖ' },
    text: {
      en: 'The World Health Organization, based in Geneva, directs international health work: fighting diseases, responding to health emergencies and helping countries build strong health systems.',
      tr: 'Cenevre merkezli Dünya Sağlık Örgütü, uluslararası sağlık çalışmalarını yönlendirir: hastalıklarla mücadele eder, sağlık acil durumlarına müdahale eder ve ülkelerin güçlü sağlık sistemleri kurmasına yardım eder.'
    }
  },
  {
    angle: 0.89, color: '#2a8c7e',
    title: { en: 'UNHCR', tr: 'BMMYK' },
    text: {
      en: 'UNHCR, the UN Refugee Agency, protects people forced to flee their homes because of conflict and persecution, and helps them find safety and build a future.',
      tr: 'BM Mülteciler Yüksek Komiserliği (BMMYK), çatışma ve zulüm nedeniyle evlerini terk etmek zorunda kalan insanları korur; güvende olmalarına ve bir gelecek kurmalarına yardım eder.'
    }
  },
  {
    angle: 1.11, color: '#2a8c7e',
    title: { en: 'WFP', tr: 'DGP' },
    text: {
      en: 'The World Food Programme is the world\'s largest humanitarian organization fighting hunger, delivering food assistance in emergencies. It won the Nobel Peace Prize in 2020.',
      tr: 'Dünya Gıda Programı, açlıkla mücadele eden dünyanın en büyük insani yardım kuruluşudur ve acil durumlarda gıda yardımı ulaştırır. 2020\'de Nobel Barış Ödülü\'nü kazandı.'
    }
  },
  {
    angle: 1.33, color: '#2a8c7e',
    title: { en: 'UNDP', tr: 'UNDP' },
    text: {
      en: 'The UN Development Programme helps countries reduce poverty, build strong institutions and make progress towards the Sustainable Development Goals.',
      tr: 'BM Kalkınma Programı, ülkelerin yoksulluğu azaltmasına, güçlü kurumlar kurmasına ve Sürdürülebilir Kalkınma Amaçları\'na doğru ilerlemesine yardım eder.'
    }
  },
  {
    angle: 1.55, color: '#2a8c7e',
    title: { en: 'UNESCO', tr: 'UNESCO' },
    text: {
      en: 'UNESCO promotes education, science and culture. It also keeps the World Heritage List, which includes the Historic Areas of Istanbul.',
      tr: 'UNESCO eğitimi, bilimi ve kültürü destekler. Ayrıca Dünya Mirası Listesi\'ni tutar; İstanbul\'un Tarihi Alanları da bu listededir.'
    }
  }
]

// the pop-up people see when they first open the game
export const welcome = {
  title: { en: 'Welcome to the UN General Assembly!', tr: 'BM Genel Kurulu\'na hoş geldin!' },
  text: {
    en: 'This is the General Assembly Hall in New York, where all 193 UN Member States meet. Move with WASD, the arrow keys or the joystick, jump with the space bar or the jump button, and drag the screen to look around. Walk to the glowing rings to learn how the UN works. Can you discover them all? (An unofficial educational project.)',
    tr: 'Burası New York\'taki Genel Kurul Salonu; BM\'nin 193 üye devleti burada toplanır. WASD, ok tuşları ya da joystick ile hareket et, boşluk tuşu ya da zıplama düğmesiyle zıpla, etrafına bakmak için ekranı sürükle. BM\'nin nasıl çalıştığını öğrenmek için parlayan halkalara yürü. Hepsini keşfedebilecek misin? (Resmî olmayan bir eğitim projesidir.)'
  },
  button: { en: 'Choose your character', tr: 'Karakterini seç' }
}

// the words for choosing a character, your seat and the photo view
// ({country} is replaced by the country the player chose)
export const seatText = {
  title: { en: 'Choose your character', tr: 'Karakterini seç' },
  name: { en: 'Name', tr: 'İsim' },
  username: { en: 'Username (optional)', tr: 'Kullanıcı adı' },
  gender: { en: 'Gender', tr: 'Cinsiyet' },
  suit: { en: 'Suit', tr: 'Takım' },
  skin: { en: 'Skin', tr: 'Ten' },
  style: { en: 'Hair', tr: 'Saç' },
  hairColor: { en: 'Color', tr: 'Renk' },
  country: { en: 'Country', tr: 'Ülke' },
  enter: { en: 'Enter the hall', tr: 'Salona gir' },
  edit: { en: 'Edit your character', tr: 'Karakterini düzenle' },
  done: { en: 'Done', tr: 'Tamam' },
  hint: {
    en: 'You represent {country}! Follow the gold arrow to find your seat.',
    tr: 'Temsil ettiğin ülke: {country}. Yerini bulmak için altın oku takip et.'
  },
  sit: {
    key: { en: 'Press E to take your seat', tr: 'Yerine oturmak için E\'ye bas' },
    touch: { en: 'Tap here to take your seat', tr: 'Yerine oturmak için dokun' }
  },
  stand: { en: 'Stand up', tr: 'Ayağa kalk' },
  photo: { en: 'Save photo', tr: 'Fotoğrafı kaydet' },
  caption: { en: 'Delegate of {country} | AYBÜMUN', tr: '{country} Delegesi | AYBÜMUN' }
}
