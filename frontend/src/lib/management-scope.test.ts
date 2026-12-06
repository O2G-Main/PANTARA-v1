import {describe,it,expect} from "vitest";
import {MEMBERS,TASKS,NOW} from "./demo/seed";
import {DEFAULT_SETTINGS} from "./engine/score";
import {managedDivision,migrateManagement,canAssignMembers,managesMember,managesTask, type TeamManagement} from "./management-scope";
import {reduceWorkspace,type DemoState} from "./demo/store";
import {changeResolution} from "./resolution/state";
import type {Account} from "./session";
const manager:Account={email:"a@example.test",name:"A",initials:"A",title:"Manager",role:"manager",home:"/dashboard"};
const other:Account={...manager,email:"b@example.test"};
const hr:Account={...manager,role:"hr",home:"/hr"};
const own={...MEMBERS[0],id:"own",division:"Teknis",team:"Backend"};
const foreign={...own,id:"other",division:"Operasional",team:"Frontend"};
const scopes:TeamManagement[]=[{division:"Teknis",team:"Backend",managerEmail:manager.email},{division:"Operasional",team:"Frontend",managerEmail:other.email}];
const task={...TASKS[0],id:"scope-task",status:"belum" as const,assignments:[],managerEmail:manager.email};
const state:DemoState={managementScopes:scopes,teams:[{division:"Teknis",name:"Backend"}],members:[own,foreign],tasks:[task],projects:[],competencies:[],decisions:[],settings:DEFAULT_SETTINGS,flowStart:{},readNotifications:[]};
const decision={id:"d",taskId:task.id,memberIds:[own.id],rank:1,preset:"seimbang" as const,decidedAt:NOW,decisionMs:0,conflictsSeen:0};
describe("HR-owned management scope",()=>{
 it("HR places an existing registered person without creating a record",()=>{
   const pool={...foreign,id:"pool",team:"",division:""};const source={...state,members:[...state.members,pool]};
   const next=reduceWorkspace(source,{type:"authorized",account:hr,action:{type:"placeMembers",ids:[pool.id],division:"Teknis",team:"Backend"}});
   expect(next.members).toHaveLength(source.members.length);expect(next.members.find(m=>m.id===pool.id)).toEqual({...pool,team:"Backend",division:"Teknis"});
   expect(managesMember(manager,next.members.find(m=>m.id===pool.id)!,scopes)).toBe(true);
 });
 it("Manager places an existing person only inside their division",()=>{
   const local={...own,id:"local",team:""};const source={...state,members:[...state.members,local,{...foreign,id:"pool",division:"",team:""}]};
   const next=reduceWorkspace(source,{type:"authorized",account:manager,action:{type:"placeMembers",ids:[local.id],division:"Teknis",team:"Backend"}});
   expect(next.members.find(m=>m.id===local.id)?.team).toBe("Backend");expect(next.members).toHaveLength(source.members.length);
   for(const id of [foreign.id,"pool"])expect(()=>reduceWorkspace(source,{type:"authorized",account:manager,action:{type:"placeMembers",ids:[id],division:"Teknis",team:"Backend"}})).toThrow(/divisi/);
   expect(()=>reduceWorkspace(source,{type:"authorized",account:manager,action:{type:"placeMembers",ids:[local.id],division:"Teknis",team:"Tidak ada"}})).toThrow();
 });
 it("Manager creates and renames teams only in their division",()=>{
   const next=reduceWorkspace(state,{type:"authorized",account:manager,action:{type:"saveTeam",division:"Teknis",name:"Web"}});
   const renamed=reduceWorkspace(next,{type:"authorized",account:manager,action:{type:"saveTeam",division:"Teknis",previous:"Backend",name:"API"}});
   expect(renamed.members.find(m=>m.id===own.id)?.team).toBe("API");expect(renamed.teams).toContainEqual({division:"Teknis",name:"Web"});
   expect(()=>reduceWorkspace(next,{type:"authorized",account:manager,action:{type:"saveTeam",division:"Teknis",name:"web"}})).toThrow();
   expect(()=>reduceWorkspace(next,{type:"authorized",account:manager,action:{type:"saveTeam",division:"Operasional",name:"Web"}})).toThrow(/divisi/);
 });
 it("migrates old grants without granting more than one division or changing people",()=>{
   const old=[...scopes,{division:"Pemasaran",team:"Konten",managerEmail:other.email}];
   const migrated=migrateManagement(old);expect(managedDivision(other,migrated)).toBe("Operasional");expect(managedDivision(other,old)).toBeUndefined();
   expect(managesMember(manager,{...own,team:"QA"},scopes)).toBe(true);
 });
 it("HR must release a previous division before assigning another",()=>{
   expect(()=>reduceWorkspace(state,{type:"authorized",account:hr,action:{type:"setDivisionManager",scope:{division:"Teknis",managerEmail:other.email}}})).toThrow(/divisi lain/);
 });
 it("fails closed without scope, including a Manager with no memberId",()=>{expect(managesMember(manager,own)).toBe(false);expect(canAssignMembers(manager,task,[own.id],state.members,[])).toBe(false);expect(canAssignMembers(manager,task,[own.id],state.members,scopes)).toBe(true);});
 it("does not use matching division or ability as authority",()=>{expect(managesMember(manager,foreign,scopes)).toBe(false);expect(canAssignMembers(manager,task,[foreign.id],state.members,scopes)).toBe(false);expect(managesMember(hr,own,scopes)).toBe(false);expect(managesMember(manager,{...own,isActive:false},scopes)).toBe(false);});
 it("denies forged direct assignments and another Manager's unassigned task",()=>{expect(()=>reduceWorkspace(state,{type:"authorized",account:manager,action:{type:"assign",id:task.id,assignments:[{memberId:foreign.id,hours:3}],decision}})).toThrow(/divisi/);expect(managesTask(other,task,state.members,scopes)).toBe(false);const next=reduceWorkspace(state,{type:"authorized",account:manager,action:{type:"assign",id:task.id,assignments:[{memberId:own.id,hours:3}],decision}});expect(next.tasks[0].managerEmail).toBe(manager.email);expect(state.tasks[0].assignments).toEqual([]);});
 it("allows only HR to transfer team responsibility and immediately revokes assignment",()=>{const scope={...scopes[0],managerEmail:"new@example.test"};expect(()=>reduceWorkspace(state,{type:"authorized",account:manager,action:{type:"setDivisionManager",scope}})).toThrow(/HR/);const next=reduceWorkspace(state,{type:"authorized",account:hr,action:{type:"setDivisionManager",scope}});expect(managesMember(manager,own,next.managementScopes)).toBe(false);expect(managesMember({...other,email:"new@example.test"},own,next.managementScopes)).toBe(true);expect(next.members).toBe(state.members);});
 it("checks reallocation, split and support at the state boundary",()=>{for(const extra of [{strategy:"reallocate" as const,changes:[{taskId:task.id,memberId:foreign.id}]},{strategy:"support" as const,changes:[],support:{memberId:foreign.id,hours:2,note:"Pendamping dari luar tim"}},{strategy:"split" as const,changes:[],parts:[{id:"part",title:"Bagian",description:"Keluaran bagian tugas",hours:3,memberId:foreign.id,dueDate:task.dueDate,requirements:[],confirmed:true,checklist:[]}]}])expect(()=>changeResolution(state,{kind:"save",id:"p",at:NOW,input:{taskId:task.id,reason:"Penyesuaian untuk kebutuhan tugas",...extra}},manager)).toThrow(/divisi/);});
 it("keeps old tasks assigned to the team under its current HR-appointed Manager",()=>{const assigned={...task,assignments:[{memberId:own.id,hours:3}]};const transferred=[{...scopes[0],managerEmail:other.email}];expect(managesTask(other,assigned,state.members,transferred)).toBe(true);expect(managesTask(manager,assigned,state.members,transferred)).toBe(false);});
});

it("division responsibility transfers existing unassigned work without changing its author",()=>{
 const scoped={...task,division:"Teknis"};
 const transferred=[{division:"Teknis",managerEmail:other.email}];
 expect(managesTask(other,scoped,state.members,transferred)).toBe(true);
 expect(managesTask(manager,scoped,state.members,transferred)).toBe(false);
 expect(managesTask(manager,{...scoped,division:"Operasional"},state.members,scopes)).toBe(false);
});
