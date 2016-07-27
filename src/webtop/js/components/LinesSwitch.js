/**
 * Created by Administrator on 2016-7-25.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Link} from 'react-router';
import {Cascader} from 'antd';

class LinesSwitch extends Component {

    constructor(props){
        super(props);
        this.lineIdNodes = [];
    }

    render(){
        const {fixtures,urlParams} = this.props;
        const {shopId,fixtureId} = urlParams;
        let nodes = [];
        const loop = (fixtures) => {
            if (!fixtures || !fixtures.count()) {
                return null;
            }
            fixtures.map(group => {
                const subGroups = group.get('subGroups');
                let type = group.get('type');
                if(type == 'shop' && group.get('id') == shopId){
                    nodes = this.getShopsChildrens(subGroups);
                }
                loop(subGroups);
            });
        };

        loop(fixtures);

        let defaultValue = this.settingDefalutValue(nodes,fixtureId);
        return(
            <Cascader value={defaultValue} options={nodes} style={{width:'200px'}} changeOnSelect onChange={this.handleChange.bind(this)} allowClear={false}></Cascader >
        )
    }

    componentWillMount() {
        const {fixtures, listFixturesRequest} = this.props;
        if (!fixtures || !fixtures.count()) {
            listFixturesRequest();
        }
    }


    settingDefalutValue(nodes,fixtureId){
        let station = [];
        nodes.forEach(line => {
            let productStationNodes = line.children;
            if(productStationNodes && productStationNodes.length){
                productStationNodes.forEach(productStation => {
                    let fixtureNodes = productStation.children;
                    if(fixtureNodes && fixtureNodes.length){
                        fixtureNodes.forEach((fixture,index) => {
                            if(fixtureId && fixture.value == ('fixture-' + fixtureId)){
                                station.push(line.value);
                                station.push(productStation.value);
                                station.push(fixture.value);
                            }else{
                                if(index == 0){
                                    console.log('fixture.value',fixture.value);
                                    station.push(line.value);
                                    station.push(productStation.value);
                                    station.push(fixture.value);
                                    let fixtureValue = (fixture.value).split('-');
                                    this.handleFixtureIdChangePush(fixtureValue[1]);
                                }
                            }
                        });
                    }
                });
            }
        });
        return station;
    }

    getShopsChildrens(array){
        if(!array){
            return [];
        }
        let list = [];
        array.forEach(item => {
            const subGroups = item.get('subGroups');
            let type = item.get('type');
            let obj = {
                label: item.get('code'),
                value: type + '-' + item.get('id')
            };
            if(type == 'line' && !this.lineIdNodes.length){
                this.lineIdNodes.push(item.get('id'));
            }
            if(subGroups){
                let children = this.getShopsChildrens(subGroups);
                if(children.length){
                    obj.children = children;
                }
            }
            list.push(obj);
        });
        return list;
    }

    handleChange(value){
        if(value){
            value.forEach(item => {
                let values = item.split('-');
                if(values[0] == 'fixture'){
                    this.handleFixtureIdChangePush(values[1]);
                }
            });
        }
    }

    handleFixtureIdChangePush(nextFixtureId){
        const {urlParams,routes,context} = this.props;
        const {fixtureId,shopId} = urlParams;
        if(fixtureId != nextFixtureId){
            if(shopId && !isNaN(parseInt(shopId))){
                let url = `/shops/${shopId}/fixture/${nextFixtureId}`;
                if(routes && routes[2]){
                    url = url + `/${routes[2].path}`;
                }else{
                    url = url + `/calibration`;
                }
                context.router.push(url);
            }
        }
    }
}

export default reduxUtility.connectComponent({
    component: LinesSwitch,
    stateProps: [
        'fixtures',
        'lang'
    ],
    actionProps: [
        'listFixturesRequest'
    ]
});