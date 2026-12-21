/** Original local mascot illustration. No external asset requests. */
export default function Mithu({className=""}:{className?:string}){
  return <img className={"mithu "+className} src="/mithu.webp" alt="" aria-hidden="true" width={512} height={512} draggable={false}/>;
}
