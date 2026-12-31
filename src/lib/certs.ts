import type { Cert } from '../types'

export const CERT_BRANDS = [
  { id: 'fortinet', name: 'Fortinet NSE', hint: 'Ruta 2026 de 8 niveles' },
  { id: 'cisco', name: 'Cisco', hint: 'CCST, CCNA, CCNP y CCIE' },
  { id: 'huawei', name: 'Huawei', hint: 'HCIA, HCIP y HCIE' },
  { id: 'mikrotik', name: 'MikroTik', hint: 'MTCNA y nivel Engineer' },
  { id: 'juniper', name: 'Juniper', hint: 'JNCIA a JNCIE' },
  { id: 'aws', name: 'AWS', hint: 'Foundational a Professional' },
  { id: 'pmi', name: 'PMI', hint: 'CAPM, PMP y ACP' },
] as const

function node(
  id: string,
  brand: string,
  code: string,
  name: string,
  level: string,
  requires: string[] = [],
  requiresAny: string[] = [],
): Cert {
  return { id, brand, code, name, level, requires, requiresAny, earned: false, notes: '' }
}

export function officialCerts(): Cert[] {
  return [
    node('nse-1', 'fortinet', 'NSE 1', 'Cybersecurity and Cloud Fundamentals', 'Base'),
    node('nse-2', 'fortinet', 'NSE 2', 'Introduction to the Next Generation Firewall', 'Base', ['nse-1']),
    node('nse-3', 'fortinet', 'NSE 3', 'FortiGate Operator', 'Base', ['nse-2']),
    node('nse-4', 'fortinet', 'NSE 4', 'FortiOS Administrator', 'Administrator', ['nse-3']),
    node('nse-5-sn', 'fortinet', 'NSE 5', 'Secure Networking', 'Professional', ['nse-4']),
    node('nse-5-sase', 'fortinet', 'NSE 5', 'SASE', 'Professional', ['nse-4']),
    node('nse-5-cloud', 'fortinet', 'NSE 5', 'Cloud Security', 'Professional', ['nse-4']),
    node('nse-5-soc', 'fortinet', 'NSE 5', 'Security Operations', 'Professional', ['nse-4']),
    node('nse-6-sn', 'fortinet', 'NSE 6', 'Secure Networking', 'Specialist', ['nse-4']),
    node('nse-6-sase', 'fortinet', 'NSE 6', 'SASE', 'Specialist', ['nse-4']),
    node('nse-6-cloud', 'fortinet', 'NSE 6', 'Cloud Security', 'Specialist', ['nse-4']),
    node('nse-6-soc', 'fortinet', 'NSE 6', 'Security Operations', 'Specialist', ['nse-4']),
    node('nse-7-sn', 'fortinet', 'NSE 7', 'Secure Networking Architect', 'Architect', ['nse-4'], ['nse-5-sn', 'nse-6-sn']),
    node('nse-7-sase', 'fortinet', 'NSE 7', 'SASE Architect', 'Architect', ['nse-4'], ['nse-5-sase', 'nse-6-sase']),
    node('nse-7-cloud', 'fortinet', 'NSE 7', 'Cloud Security Architect', 'Architect', ['nse-4'], ['nse-5-cloud', 'nse-6-cloud']),
    node('nse-7-soc', 'fortinet', 'NSE 7', 'Security Operations Architect', 'Architect', ['nse-4'], ['nse-5-soc', 'nse-6-soc']),
    node('nse-8', 'fortinet', 'NSE 8', 'Cybersecurity Expert', 'Expert', ['nse-4'], ['nse-7-sn', 'nse-7-sase', 'nse-7-cloud', 'nse-7-soc']),

    node('ccst-net', 'cisco', 'CCST', 'Networking', 'Support'),
    node('ccna', 'cisco', 'CCNA', 'Cisco Certified Network Associate', 'Associate'),
    node('ccna-cbr', 'cisco', 'CCNA', 'Cybersecurity', 'Associate', ['ccna']),
    node('ccna-auto', 'cisco', 'CCNA', 'Automation', 'Associate', ['ccna']),
    node('ccnp-ent', 'cisco', 'CCNP', 'Enterprise', 'Professional', ['ccna']),
    node('ccnp-sec', 'cisco', 'CCNP', 'Security', 'Professional', ['ccna']),
    node('ccnp-sp', 'cisco', 'CCNP', 'Service Provider', 'Professional', ['ccna']),
    node('ccie-ent', 'cisco', 'CCIE', 'Enterprise Infrastructure', 'Expert', ['ccnp-ent']),

    node('hcia-datacom', 'huawei', 'HCIA', 'Datacom', 'Associate'),
    node('hcia-security', 'huawei', 'HCIA', 'Security', 'Associate'),
    node('hcip-datacom', 'huawei', 'HCIP', 'Datacom', 'Professional', ['hcia-datacom']),
    node('hcip-security', 'huawei', 'HCIP', 'Security', 'Professional', ['hcia-security']),
    node('hcie-datacom', 'huawei', 'HCIE', 'Datacom', 'Expert', ['hcip-datacom']),
    node('hcie-security', 'huawei', 'HCIE', 'Security', 'Expert', ['hcip-security']),

    node('mtcna', 'mikrotik', 'MTCNA', 'MikroTik Certified Network Associate', 'Associate'),
    node('mtcre', 'mikrotik', 'MTCRE', 'Routing Engineer', 'Engineer', ['mtcna']),
    node('mtcwe', 'mikrotik', 'MTCWE', 'Wireless Engineer', 'Engineer', ['mtcna']),
    node('mtctce', 'mikrotik', 'MTCTCE', 'Traffic Control Engineer', 'Engineer', ['mtcna']),
    node('mtcume', 'mikrotik', 'MTCUME', 'User Management Engineer', 'Engineer', ['mtcna']),
    node('mtcipv6e', 'mikrotik', 'MTCIPv6E', 'IPv6 Engineer', 'Engineer', ['mtcna']),
    node('mtcse', 'mikrotik', 'MTCSE', 'Security Engineer', 'Engineer', ['mtcna']),
    node('mtcswe', 'mikrotik', 'MTCSWE', 'Switching Engineer', 'Engineer', ['mtcna']),
    node('mtcewe', 'mikrotik', 'MTCEWE', 'Enterprise Wireless Engineer', 'Engineer', ['mtcna']),
    node('mtcine', 'mikrotik', 'MTCINE', 'Inter-Networking Engineer', 'Extended', ['mtcre']),

    node('jncia-junos', 'juniper', 'JNCIA', 'Junos', 'Associate'),
    node('jncia-sec', 'juniper', 'JNCIA', 'Security', 'Associate'),
    node('jncis-ent', 'juniper', 'JNCIS', 'Enterprise Routing and Switching', 'Specialist', ['jncia-junos']),
    node('jncip-ent', 'juniper', 'JNCIP', 'Enterprise Routing and Switching', 'Professional', ['jncis-ent']),
    node('jncie-ent', 'juniper', 'JNCIE', 'Enterprise Routing and Switching', 'Expert', ['jncip-ent']),
    node('jncis-sec', 'juniper', 'JNCIS', 'Security', 'Specialist', ['jncia-sec']),
    node('jncip-sec', 'juniper', 'JNCIP', 'Security', 'Professional', ['jncis-sec']),
    node('jncie-sec', 'juniper', 'JNCIE', 'Security', 'Expert', ['jncip-sec']),

    node('aws-clf', 'aws', 'Foundational', 'Cloud Practitioner', 'Foundational'),
    node('aws-aif', 'aws', 'Foundational', 'AI Practitioner', 'Foundational'),
    node('aws-saa', 'aws', 'Associate', 'Solutions Architect', 'Associate'),
    node('aws-dva', 'aws', 'Associate', 'Developer', 'Associate'),
    node('aws-soa', 'aws', 'Associate', 'CloudOps Engineer', 'Associate'),
    node('aws-sap', 'aws', 'Professional', 'Solutions Architect', 'Professional', ['aws-saa']),
    node('aws-dop', 'aws', 'Professional', 'DevOps Engineer', 'Professional', [], ['aws-dva', 'aws-soa']),
    node('aws-scs', 'aws', 'Specialty', 'Security', 'Specialty', ['aws-saa']),

    node('capm', 'pmi', 'CAPM', 'Certified Associate in Project Management', 'Associate'),
    node('pmp', 'pmi', 'PMP', 'Project Management Professional', 'Professional'),
    node('pmi-acp', 'pmi', 'PMI-ACP', 'Agile Certified Practitioner', 'Agile'),
  ]
}

export function earnedIds(certs: Cert[]): Set<string> {
  return new Set(certs.filter((cert) => cert.earned).map((cert) => cert.id))
}

export function certStatus(
  cert: Cert,
  certs: Cert[],
  activeCertByBrand: Record<string, string> = {},
): 'earned' | 'open' | 'locked' | 'active' | 'blocked' {
  if (cert.earned) return 'earned'
  const earned = earnedIds(certs)
  const needs = cert.requires.every((id) => earned.has(id))
  const any = cert.requiresAny.length === 0 || cert.requiresAny.some((id) => earned.has(id))
  if (!needs || !any) return 'locked'
  const activeId = activeCertByBrand[cert.brand]
  if (activeId && activeId !== cert.id) {
    const active = certs.find((item) => item.id === activeId)
    if (active && !active.earned) return 'blocked'
  }
  if (activeId === cert.id) return 'active'
  return 'open'
}

export function nextOpenCerts(certs: Cert[], activeCertByBrand: Record<string, string> = {}): Cert[] {
  return certs.filter((cert) => {
    const status = certStatus(cert, certs, activeCertByBrand)
    return status === 'open' || status === 'active'
  })
}

export function brandProgress(certs: Cert[], brand: string): { earned: number; total: number } {
  const list = certs.filter((cert) => cert.brand === brand)
  return { earned: list.filter((cert) => cert.earned).length, total: list.length }
}

export function mergeCerts(saved: Cert[] | undefined): Cert[] {
  const catalog = officialCerts()
  if (!saved?.length || !saved[0]?.brand) return catalog
  const earned = new Set(saved.filter((cert) => cert.earned).map((cert) => cert.id))
  const custom = saved.filter((cert) => cert.id.startsWith('custom-'))
  return [...catalog.map((cert) => ({ ...cert, earned: earned.has(cert.id) })), ...custom]
}
