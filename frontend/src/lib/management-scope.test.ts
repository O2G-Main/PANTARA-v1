import {describe,it,expect} from "vitest";
import {MEMBERS,TASKS,NOW} from "./demo/seed";
import {DEFAULT_SETTINGS} from "./engine/score";
import {canAssignMembers,managesMember,managesTask, type TeamManagement} from "./management-scope";
import {reduceWorkspace,type DemoState} from "./demo/store";
import {changeResolution} from "./resolution/state";
import type {Account} from "./session";
const manager:Account={email:"a@example.test",name:"A",initials:"A",title:"Manager",role:"manager",home:"/dashboard"};
const other:Account={...manager,email:"b@example.test"};
const hr:Account={...manager,role:"hr",home:"/hr"};
const own={...MEMBERS[0],id:"own",division:"Teknis",team:"Backend"};
const foreign={...own,id:"other",team:"Frontend"};
const scopes:TeamManagement[]=[{division:"Teknis",team:"Backend",managerEmail:manager.email},{division:"Teknis",team:"Frontend",managerEmail:other.email}];
const task={...TASKS[0],id:"scope-task",status:"belum" as const,assignments:[],managerEmail:manager.email};
const state:DemoState={managementScopes:scopes,members:[own,foreign],tasks:[task],projects:[],competencies:[],decisions:[],settings:DEFAULT_SETTINGS,flowStart:{},readNotifications:[]};
const decision={id:"d",taskId:task.id,memberIds:[own.id],rank:1,preset:"seimbang" as const,decidedAt:NOW,decisionMs:0,conflictsSeen:0};
describe("HR-owned management scope",()=>{
 it("HR places an existing registered person without creating a record",()=>{
   const pool={...foreign,id:"pool",team:"",division:""};const source={...state,members:[...state.members,pool]};
   const next=reduceWorkspace(source,{type:"authorized",account:hr,action:{type:"placeMembers",ids:[pool.id],division:"Teknis",team:"Backend"}});
   expect(next.members).toHaveLength(source.members.length);expect(next.members.find(m=>m.id===pool.id)).toEqual({...pool,team:"Backend",division:"Teknis"});
   expect(managesMember(manager,next.members.find(m=>m.id===pool.id)!,scopes)).toBe(true);
 });
 it("rejects every Manager placement even into their own team or from unassigned members",()=>{
   const source={...state,members:[...state.members,{...foreign,id:"pool",team:"",division:""}]};
   for(const id of [own.id,foreign.id,"pool"])expect(()=>reduceWorkspace(source,{type:"authorized",account:manager,action:{type:"placeMembers",ids:[id],division:"Teknis",team:"Backend"}})).toThrow(/HR/);
   expect(source.members.find(m=>m.id==="pool")?.team).toBe("");
 });
 it("fails closed without scope, including a Manager with no memberId",()=>{expect(managesMember(manager,own)).toBe(false);expect(canAssignMembers(manager,task,[own.id],state.members,[])).toBe(false);expect(canAssignMembers(manager,task,[own.id],state.members,scopes)).toBe(true);});
 it("does not use matching division or ability as authority",()=>{expect(managesMember(manager,foreign,scopes)).toBe(false);expect(canAssignMembers(manager,task,[foreign.id],state.members,scopes)).toBe(false);expect(managesMember(hr,own,scopes)).toBe(false);expect(managesMember(manager,{...own,isActive:false},scopes)).toBe(false);});
 it("denies forged direct assignments and another Manager's unassigned task",()=>{expect(()=>reduceWorkspace(state,{type:"authorized",account:manager,action:{type:"assign",id:task.id,assignments:[{memberId:foreign.id,hours:3}],decision}})).toThrow(/tim/);expect(managesTask(other,task,state.members,scopes)).toBe(false);const next=reduceWorkspace(state,{type:"authorized",account:manager,action:{type:"assign",id:task.id,assignments:[{memberId:own.id,hours:3}],decision}});expect(next.tasks[0].managerEmail).toBe(manager.email);expect(state.tasks[0].assignments).toEqual([]);});
 it("allows only HR to transfer team responsibility and immediately revokes assignment",()=>{const scope={...scopes[0],managerEmail:other.email};expect(()=>reduceWorkspace(state,{type:"authorized",account:manager,action:{type:"setTeamManager",scope}})).toThrow(/HR/);const next=reduceWorkspace(state,{type:"authorized",account:hr,action:{type:"setTeamManager",scope}});expect(managesMember(manager,own,next.managementScopes)).toBe(false);expect(managesMember(other,own,next.managementScopes)).toBe(true);expect(next.members).toBe(state.members);});
 it("checks reallocation, split and support at the state boundary",()=>{for(const extra of [{strategy:"reallocate" as const,changes:[{taskId:task.id,memberId:foreign.id}]},{strategy:"support" as const,changes:[],support:{memberId:foreign.id,hours:2,note:"Pendamping dari luar tim"}},{strategy:"split" as const,changes:[],parts:[{id:"part",title:"Bagian",description:"Keluaran bagian tugas",hours:3,memberId:foreign.id,dueDate:task.dueDate,requirements:[],confirmed:true,checklist:[]}]}])expect(()=>changeResolution(state,{kind:"save",id:"p",at:NOW,input:{taskId:task.id,reason:"Penyesuaian untuk kebutuhan tugas",...extra}},manager)).toThrow(/tim/);});
 it("keeps old tasks assigned to the team under its current HR-appointed Manager",()=>{const assigned={...task,assignments:[{memberId:own.id,hours:3}]};const transferred=[{...scopes[0],managerEmail:other.email}];expect(managesTask(other,assigned,state.members,transferred)).toBe(true);expect(managesTask(manager,assigned,state.members,transferred)).toBe(false);});
});
