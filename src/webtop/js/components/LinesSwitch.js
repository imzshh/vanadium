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
        const {stationGroups,urlParams} = this.props;
        const {stationId} = urlParams;
        let nodes = [];
        const loop = (stationGroups) => {
            if (!stationGroups || !stationGroups.count()) {
                return null;
            }
            stationGroups.map(group => {
                const subGroups = group.get('subGroups');
                let type = group.get('type');
                if(type == 'shop'){
                    const stationNodes = this.getShopsChildrens(subGroups);
                    nodes = nodes.concat(stationNodes);
                }
                loop(subGroups);
            });
        };

        loop(stationGroups);

        let defaultValue = this.settingDefalutValue(nodes,stationId);
        return(
            <Cascader value={defaultValue} options={nodes} style={{width:'200px'}} changeOnSelect onChange={this.handleChange.bind(this)}
                      allowClear={false}></Cascader>
        )
    }

    componentWillMount() {
        const {stationGroups, listStationsRequest} = this.props;
        if (!stationGroups || !stationGroups.count()) {
            listStationsRequest();
        }
    }

    componentDidUpdate(nextProps){
        const {onChange} = nextProps;
        const {stationId} = nextProps.urlParams;
        if(!stationId){
            if(this.stationIdNodes){
                if(onChange){
                    onChange(this.stationIdNodes);
                }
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

    handleChange(value){
        const {onChange} = this.props;
        if(value){
            value.forEach(item => {
                let values = item.split('-');
                if(values[0] == 'productStation'){
                    if(onChange){
                        onChange(values[1]);
                    }
                }
            });
        }
    }
}

export default reduxUtility.connectComponent({
    component: LinesSwitch,
    stateProps: [
        'stationGroups',
        'lang'
    ],
    actionProps: [
        'listStationsRequest'
    ]
});