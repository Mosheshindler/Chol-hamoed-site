-- Updates the 5 premium ("Yidly") videos' purchase links from the old mostlymusic.com
-- Shopify store to the new playmostly.com streaming site. The new site uses a completely
-- different URL structure (no overlap with the old /products/<slug> links), so these are
-- real replacements, not a domain swap -- verified against the new site's catalogue, with
-- exact URLs confirmed by the site owner.

update public.videos set purchase_url = 'https://playmostly.com/title/the-gadget-guy'
  where slug = 'the-gadget-guy';

update public.videos set purchase_url = 'https://playmostly.com/title/buried-treasure'
  where slug = 'buried-treasure';

update public.videos set purchase_url = 'https://playmostly.com/title/the-chanukah-program-musical-challenge'
  where slug = 'musical-challenge-episode-one';

update public.videos set purchase_url = 'https://playmostly.com/title/the-chanukah-program-musical-challenge-2'
  where slug = 'yidly-musical-challange-2-promo';

update public.videos set purchase_url = 'https://playmostly.com/title/the-chanukah-program-musical-challenge-junior'
  where slug = 'musical-challenge-junior';
