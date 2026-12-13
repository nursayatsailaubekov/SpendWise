import budgets from '../assets/figma/icon-01.svg'
import right from '../assets/figma/icon-02.svg'
import wallet from '../assets/figma/icon-03.svg'
import goals from '../assets/figma/icon-04.svg'
import profile from '../assets/figma/icon-05.svg'
import dashboard from '../assets/figma/icon-06.svg'
import check from '../assets/figma/icon-07.svg'
import up from '../assets/figma/icon-08.svg'
import down from '../assets/figma/icon-09.svg'
import transactions from '../assets/figma/icon-10.svg'
import plus from '../assets/figma/icon-11.svg'
import profileSmall from '../assets/figma/icon-12.svg'
import chevron from '../assets/figma/icon-13.svg'
import bell from '../assets/figma/icon-14.svg'
import search from '../assets/figma/transaction-icon.svg'

const icons = {
  budgets,
  right,
  wallet,
  goals,
  profile,
  dashboard,
  check,
  up,
  down,
  transactions,
  plus,
  profileSmall,
  chevron,
  bell,
  search,
}

function FigmaIcon({ name, className = '' }) {
  return <img alt="" aria-hidden="true" className={`figma-icon ${className}`} src={icons[name]} />
}

export default FigmaIcon
