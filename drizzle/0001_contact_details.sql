-- Public Yeşilova contact: https://yandex.com.tr/maps/org/bear_lounge/177304297762/
-- Directions: https://restoranim.net/ankara/etimesgut/kafe/bear-lounge
UPDATE site_settings SET value='0501 158 77 57', updated_at=CURRENT_TIMESTAMP WHERE key='phone' AND value='';
UPDATE site_settings SET value='https://www.google.com/maps/search/?api=1&query=Bear+Lounge+Ye%C5%9Filova+4016+Cadde+Etimesgut+Ankara', updated_at=CURRENT_TIMESTAMP WHERE key='googleUrl' AND value='';
UPDATE site_settings SET value='https://www.google.com/maps/dir/?api=1&destination=39.964405%2C32.610975', updated_at=CURRENT_TIMESTAMP WHERE key='locationUrl' AND value='';
UPDATE branches SET phone='0501 158 77 57', updated_at=CURRENT_TIMESTAMP WHERE id=1 AND phone='';
UPDATE branches SET map_url='https://www.google.com/maps/dir/?api=1&destination=39.964405%2C32.610975', updated_at=CURRENT_TIMESTAMP WHERE id=1 AND map_url='';
