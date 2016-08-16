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
        this.stationIdNodes = null;
        this.fixtureNodeId = null;
    }

    render(){
        const {fixtures,urlParams} = this.props;
        const {shopId,stationId} = urlParams;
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

        let defaultValue = this.settingDefalutValue(nodes,stationId);
        return(
            <Cascader value={defaultValue} options={nodes} style={{width:'200px'}} changeOnSelect onChange={this.handleChange.bind(this)}
                      allowClear={false}></Cascader>
        )
    }

    componentWillMount() {
        const {fixtures, listFixturesRequest} = this.props;
        if (!fixtures || !fixtures.count()) {
            listFixturesRequest();
        }
    }

    componentDidUpdate(nextProps){
        const {fixtures} = nextProps;
        const {stationId} = nextProps.urlParams;
        if(!stationId){
            if(this.stationIdNodes){
                this.loopShops(nextProps.urlParams,fixtures);
                this.handleStationIdChangePush(this.stationIdNodes);
            }
        }
    }

    settingDefalutValue(nodes,stationId){
        let station = [];
        nodes.forEach((line,lineIndex) => {
            let productStationNodes = line.children;
            if(productStationNodes && productStationNodes.length){
                productStationNodes.forEach((productStation,index) => {
                    if(stationId && productStation.value == ('productStation-' + stationId)){
                        station.push(line.value);
                        station.push(productStation.value);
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
            if(type == 'fixture'){
                return;
            }
            let obj = {
                label: item.get('code'),
                value: type + '-' + item.get('id')
            };
            if(type == 'productStation' && !this.stationIdNodes){
                this.stationIdNodes = item.get('id');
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

    loopShops(params,fixtures){
        const {shopId,stationId} = params;
        if (!fixtures || !fixtures.count()) {
            return null;
        }
        fixtures.map(fixture => {
            const subGroups = fixture.get('subGroups');
            let type = fixture.get('type');
            if(type == 'shop' && fixture.get('id') == shopId){
                this.getFixtureIds(subGroups,stationId);
            }
            this.loopShops(params,subGroups);
        });
    };

    getFixtureIds(array,stationId){
        if(!array){
            return [];
        }
        array.forEach(item => {
            const subGroups = item.get('subGroups');
            let type = item.get('type');
            if(type == 'productStation' && item.get('id') != stationId){
                return;
            }
            if(type == 'fixture' && !this.fixtureNodeId){
                this.fixtureNodeId = item.get('id');
            }
            if(subGroups && type != 'fixture'){
                this.getFixtureIds(subGroups,stationId);
            }
        });
    }

    handleChange(value){
        const {fixtures} = this.props;
        const {shopId} = this.props.urlParams;
        if(value){
            value.forEach(item => {
                let values = item.split('-');
                if(values[0] == 'productStation'){
                    this.fixtureNodeId = null;
                    const newParams = {
                        shopId: shopId,
                        stationId: values[1]
                    };
                    this.loopShops(newParams,fixtures);
                    this.handleStationIdChangePush(values[1]);
                }
            });
        }
    }

    handleStationIdChangePush(nextStationsId){
        const {urlParams,routes,context} = this.props;
        const {stationId,shopId} = urlParams;
        if(stationId != nextStationsId){
            let url = `/shops/${shopId}/stations/${nextStationsId}`;
            if(routes.length == 2){
                url = url + `/stationFixturesReport`;
            }else if(routes.length == 3){
                if(routes[2].path.indexOf('fixtures') != -1){
                    if(this.fixtureNodeId){
                        url = url + `/fixtures/${this.fixtureNodeId}`;
                    }else{
                        url = url + `/fixtures`;
                    }
                }else if(routes[2].path.indexOf('stationFixturesReport') != -1){
                    url = url + `/stationFixturesReport`;
                }else{
                    url = url + `/${routes[2].path}`;
                }
            }else if(routes.length == 4){
                if(routes[2].path.indexOf('fixtures') != -1){
                    if(this.fixtureNodeId){
                        url = url + `/fixtures/${this.fixtureNodeId}/${routes[3].path}`;
                    }else{
                        url = url + `/fixtures`;
                    }
                }
            }
            context.router.push(url);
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