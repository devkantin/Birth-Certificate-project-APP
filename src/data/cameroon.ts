import type { CameroonRegion } from '../types'

export const REGIONS: CameroonRegion[] = [
  'Adamawa', 'Centre', 'East', 'Far North', 'Littoral',
  'North', 'North West', 'South', 'South West', 'West',
]

export const REGION_CODES: Record<CameroonRegion, string> = {
  'Adamawa':   'ADA',
  'Centre':    'CTR',
  'East':      'EST',
  'Far North': 'FNO',
  'Littoral':  'LIT',
  'North':     'NOR',
  'North West':'NWO',
  'South':     'SOU',
  'South West':'SWO',
  'West':      'WST',
}

export const REGION_CAPITALS: Record<CameroonRegion, string> = {
  'Adamawa':   'Ngaoundéré',
  'Centre':    'Yaoundé',
  'East':      'Bertoua',
  'Far North': 'Maroua',
  'Littoral':  'Douala',
  'North':     'Garoua',
  'North West':'Bamenda',
  'South':     'Ebolowa',
  'South West':'Buea',
  'West':      'Bafoussam',
}

export const DISTRICTS: Record<CameroonRegion, string[]> = {
  'Adamawa':   ['Ngaoundéré 1', 'Ngaoundéré 2', 'Ngaoundéré 3', 'Tibati', 'Meiganga', 'Tignère', 'Banyo'],
  'Centre':    ['Yaoundé 1', 'Yaoundé 2', 'Yaoundé 3', 'Yaoundé 4', 'Yaoundé 5', 'Yaoundé 6', 'Yaoundé 7', 'Mbalmayo', 'Bafia', 'Eséka', 'Mfou', 'Obala', 'Soa', 'Monatélé'],
  'East':      ['Bertoua 1', 'Bertoua 2', 'Batouri', 'Abong-Mbang', 'Yokadouma', 'Moloundou', 'Doumé', 'Lomié'],
  'Far North': ['Maroua 1', 'Maroua 2', 'Maroua 3', 'Kousseri', 'Mora', 'Mokolo', 'Yagoua', 'Kaelé'],
  'Littoral':  ['Douala 1', 'Douala 2', 'Douala 3', 'Douala 4', 'Douala 5', 'Nkongsamba', 'Edéa', 'Loum', 'Mbanga', 'Yabassi'],
  'North':     ['Garoua 1', 'Garoua 2', 'Garoua 3', 'Ngong', 'Figuil', 'Rey-Bouba', 'Touboro', 'Pitoa'],
  'North West':['Bamenda 1', 'Bamenda 2', 'Bamenda 3', 'Kumbo', 'Wum', 'Nkambe', 'Fundong', 'Ndop', 'Batibo'],
  'South':     ['Ebolowa 1', 'Ebolowa 2', 'Ambam', 'Kribi', 'Sangmélima', 'Djoum', 'Mintom'],
  'South West':['Buea', 'Limbe 1', 'Limbe 2', 'Limbe 3', 'Kumba 1', 'Kumba 2', 'Kumba 3', 'Mamfe', 'Mundemba'],
  'West':      ['Bafoussam 1', 'Bafoussam 2', 'Bafoussam 3', 'Baham', 'Bafang', 'Mbouda', 'Dschang', 'Foumban', 'Foumbot'],
}

export const NATIONALITIES = [
  'Cameroonian', 'Nigerian', 'Chadian', 'Central African', 'Congolese',
  'Equatorial Guinean', 'Gabonese', 'French', 'American', 'British', 'Other',
]

export const OCCUPATIONS = [
  'Farmer', 'Teacher', 'Nurse', 'Doctor', 'Engineer', 'Merchant/Trader',
  'Civil Servant', 'Driver', 'Student', 'Housewife/Homemaker', 'Lawyer',
  'Accountant', 'Military/Police', 'Pastor/Religious Leader', 'Artisan',
  'Business Owner', 'Unemployed', 'Other',
]

export const COURTS: Record<CameroonRegion, string[]> = {
  'Adamawa':   ["Tribunal de Grande Instance de Ngaoundéré", "Cour d'Appel de l'Adamaoua"],
  'Centre':    ["Tribunal de Grande Instance de Yaoundé", "Cour d'Appel du Centre"],
  'East':      ["Tribunal de Grande Instance de Bertoua", "Cour d'Appel de l'Est"],
  'Far North': ["Tribunal de Grande Instance de Maroua", "Cour d'Appel de l'Extrême-Nord"],
  'Littoral':  ["Tribunal de Grande Instance de Douala", "Cour d'Appel du Littoral"],
  'North':     ["Tribunal de Grande Instance de Garoua", "Cour d'Appel du Nord"],
  'North West':["High Court of Bamenda", "Court of Appeal of the North West"],
  'South':     ["Tribunal de Grande Instance d'Ebolowa", "Cour d'Appel du Sud"],
  'South West':["High Court of Buea", "Court of Appeal of the South West"],
  'West':      ["Tribunal de Grande Instance de Bafoussam", "Cour d'Appel de l'Ouest"],
}
