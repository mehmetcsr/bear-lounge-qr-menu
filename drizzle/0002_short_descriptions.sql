UPDATE products SET description=CASE category_id
WHEN 1 THEN 'Klasik kahve lezzeti.' WHEN 2 THEN 'Özel kahve lezzeti.'
WHEN 3 THEN 'Sıcak bir mola.' WHEN 4 THEN 'Soğuk kahve keyfi.'
WHEN 5 THEN 'Buz gibi ferahlık.' WHEN 6 THEN 'Yumuşak içimli smoothie.'
WHEN 7 THEN 'Serinletici bir seçim.' WHEN 8 THEN 'Kremalı içecek keyfi.'
WHEN 9 THEN 'Ferah limonata lezzeti.' WHEN 10 THEN 'Bubble içecek keyfi.'
WHEN 11 THEN 'Sıcak, meyveli bir mola.' WHEN 12 THEN 'Soğuk frappe keyfi.'
WHEN 13 THEN 'Demli bir mola.' WHEN 14 THEN 'Serin bir eşlikçi.'
WHEN 15 THEN 'Sıcak tost keyfi.' WHEN 16 THEN 'Pratik bir lezzet.'
WHEN 17 THEN 'Sıcak gözleme keyfi.' WHEN 18 THEN 'Paylaşmalık bir atıştırmalık.'
WHEN 19 THEN 'Tatlı bir mola.' WHEN 20 THEN 'Sohbete eşlik eder.'
ELSE description END, updated_at=CURRENT_TIMESTAMP
WHERE description='' OR description LIKE 'Patates kızartması, zeytin,%';
