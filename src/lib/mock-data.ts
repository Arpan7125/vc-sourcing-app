
export interface Company {
  id: string
  name: string
  url: string
  description: string
  sector: string
  stage: string
  foundedYear: number
  location: string
  logo?: string
  fundingTotal?: string
  employeeCount?: string
  contactEmail?: string
}

export const mockCompanies: Company[] = [
  {
    id: "1",
    name: "Solaris AI",
    url: "https://solanis.ai",
    description: "AI-powered solar panel optimization for residential homes.",
    sector: "CleanTech",
    stage: "Seed",
    foundedYear: 2023,
    location: "San Francisco, CA",
    fundingTotal: "$2.5M",
    employeeCount: "10-50"
  },
  {
    id: "2",
    name: "BioGenix",
    url: "https://biogenix.io",
    description: "Next-gen gene editing platform for personalized medicine.",
    sector: "BioTech",
    stage: "Series A",
    foundedYear: 2021,
    location: "Boston, MA",
    fundingTotal: "$15M",
    employeeCount: "50-200"
  },
  {
    id: "3",
    name: "FinFlow",
    url: "https://finflow.app",
    description: "Automated financial workflows for SMBs.",
    sector: "FinTech",
    stage: "Series B",
    foundedYear: 2019,
    location: "New York, NY",
    fundingTotal: "$40M",
    employeeCount: "100-500"
  },
  {
    id: "4",
    name: "CyberShield",
    url: "https://cybershield.security",
    description: "Advanced threat detection using machine learning.",
    sector: "Cybersecurity",
    stage: "Series A",
    foundedYear: 2022,
    location: "Tel Aviv, Israel",
    fundingTotal: "$12M",
    employeeCount: "20-50"
  },
  {
    id: "5",
    name: "EdVance",
    url: "https://edvance.edu",
    description: "Personalized learning platform for higher education.",
    sector: "EdTech",
    stage: "Seed",
    foundedYear: 2024,
    location: "Austin, TX",
    fundingTotal: "$1.8M",
    employeeCount: "10-20"
  },
  {
    id: "6",
    name: "GreenLogistics",
    url: "https://greenlogistics.com",
    description: "Sustainable supply chain management solutions.",
    sector: "Logistics",
    stage: "Series C",
    foundedYear: 2018,
    location: "Berlin, Germany",
    fundingTotal: "$85M",
    employeeCount: "500+"
  },
  {
    id: "7",
    name: "HealthConnect",
    url: "https://healthconnect.med",
    description: "Telehealth platform connecting patients with specialists worldwide.",
    sector: "HealthTech",
    stage: "Series B",
    foundedYear: 2020,
    location: "London, UK",
    fundingTotal: "$30M",
    employeeCount: "100-250"
  },
  {
    id: "8",
    name: "SpaceXplore",
    url: "https://spacexplore.tech",
    description: "Commercial space exploration and resource mining.",
    sector: "DeepTech",
    stage: "Series A",
    foundedYear: 2021,
    location: "Los Angeles, CA",
    fundingTotal: "$25M",
    employeeCount: "50-100"
  },
  {
    id: "9",
    name: "AgriSmart",
    url: "https://agrismart.farm",
    description: "IoT solutions for precision agriculture.",
    sector: "AgriTech",
    stage: "Seed",
    foundedYear: 2023,
    location: "Des Moines, IA",
    fundingTotal: "$3M",
    employeeCount: "15-30"
  },
  {
    id: "10",
    name: "BlockChainify",
    url: "https://blockchainify.crypto",
    description: "Enterprise blockchain infrastructure as a service.",
    sector: "Crypto/Web3",
    stage: "Series A",
    foundedYear: 2022,
    location: "Remote",
    fundingTotal: "$10M",
    employeeCount: "30-60"
  }
]
