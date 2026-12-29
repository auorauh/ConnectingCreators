import test from "node:test";
import assert from "node:assert/strict";
import { catalog, validItems } from "../src/app/catalog.mjs";
import { submitPaid, resolveLines } from "../src/app/api/tapstitch.mjs";

const session = {
  mode:"payment", payment_status:"paid", livemode:true, currency:"usd",
  payment_intent:"pi_Example",amount_subtotal:12500,
  metadata:{shop:"cc-v1",basket:'[["diino","M",1],["pink","XL",1]]'},
  collected_information:{shipping_details:{name:"Test Buyer",address:{
    country:"US",state:"UT",city:"Test",postal_code:"84101",line1:"Example Street"
  }}},customer_details:{phone:"+12025550123"}
};
test("invalid sizes, unknown products and negative quantities are rejected",()=>{
  for(const item of [{id:"diino",size:"3XL",quantity:1},{id:"other",size:"M",quantity:1},
    {id:"pink",size:"L",quantity:-1}]) assert.equal(validItems([item]),false);
});
test("only a paid, matching, live store session goes through", async()=>{
  const unexpected = async()=>assert.fail();
  for(const change of [{livemode:false},{metadata:{}},{payment_status:"unpaid"}])
    await submitPaid({...session,...change},unexpected);
  await assert.rejects(submitPaid({...session,amount_subtotal:5000},unexpected),/amount/);
});
test("mixed cart sends both designs only once and never confirms or pays", async()=>{
  const orders=[];
  async function api(path,data,key) {
    if(path.startsWith("orders?")) return {orders};
    if(path.startsWith("designs/")) return {design:{id:path.split("/")[1],color_ids:["1"],catalog_product_id:path.endsWith(catalog.pink.design)?"tee":"hoodie"}};
    if(path.startsWith("catalog/")) {
      const tee=path.endsWith("tee");
      return {product:{variants:[{color:{id:"1",name:tee?"Black":"Dark Green"},size:tee?"XL":"M",id:tee?"black-xl":"green-m"}]}};
    }
    if(path==="orders/shipping-options") return {fulfillment_options:[{fulfillment_center:"international",shipping_types:[{id:2,shipping_cost:{currency:"USD",amount:"9.00"}}]}]};
    assert.equal(path,"orders");
    assert.equal(key,"cc_pi_Example");
    orders.push(data);
    return {order:{id:"123"}};
  }
  await submitPaid(session,api);
  await submitPaid(session,api);
  assert.equal(orders.length,1);
  assert.deepEqual(orders[0].line_items,[
    {design_id:"1574780583496826880",catalog_variant_id:"green-m",quantity:1},
    {design_id:"1576565875958575104",catalog_variant_id:"black-xl",quantity:1}
  ]);
  await assert.rejects(resolveLines([{id:"pink",size:"M",quantity:1}],api),/size/);
});
