/**
 * Created by Administrator on 2016/6/15.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Link} from 'react-router';
import {Cascader} from 'antd';

class PartsSwitch extends Component {

    constructor(props){
        super(props);
        this.state = {
            modelId: ''
        };
        this.partIdNodes = [];
    }

    render(){
        const {groups,shopId,partId,regionId} = this.props;
        let nodes = [];
        const loop = (groups) => {
            if (!groups || !groups.count()) {
                return null;
            }
            groups.map(group => {
                const subGroups = group.get('subGroups');
                let type = group.get('type');
                if(type == 'shop' && group.get('id') == shopId){
                    nodes = this.getShopsChildrens(subGroups);
                }
                loop(subGroups);
            });
        };

        loop(groups);

        let defaultValue = this.settingDefalutValue(nodes,partId,regionId);
        return(
            <Cascader value={defaultValue} options={nodes} style={{width:'200px'}} changeOnSelect onChange={this.handleChange.bind(this)} allowClear={false}></Cascader >
        )
    }

    componentWillMount() {
        const {groups, listGroupsRequest} = this.props;
        if (!groups.count()) {
            listGroupsRequest();
        }
    }

    componentDidUpdate(nextProps){
        const {partId} = nextProps;
        if(!partId || isNaN(parseInt(partId))){
            if(this.partIdNodes.length){
                if(nextProps.onPartIdChange){
                    nextProps.onPartIdChange(this.partIdNodes[0]);
                }
            }
        }
    }

    settingDefalutValue(nodes,partId,regionId){
        let station = [];
        if(partId){
            nodes.forEach(node => {
                let modelNodes = node.children;
                if(modelNodes && modelNodes.length){
                    modelNodes.forEach(model => {
                        let partNodes = model.children;
                        if(partNodes && partNodes.length){
                            partNodes.forEach(part => {
                                let regionNodes = part.children;
                                if(part.value == ('part-' + partId)){
                                    station.push(node.value);
                                    station.push(model.value);
                                    station.push(part.value);
                                }
                                if(regionNodes && regionNodes.length){
                                    regionNodes.forEach(region => {
                                        if(region.value == ('region-' + regionId)){
                                            station.push(region.value);
                                        }
                                    });
                                }
                            });
                        }
                    });
                }
            });
        }
        return station;
    }

    getShopsChildrens(array){
        if(!array){
            return [];
        }
        const {showItem} = this.props;
        let list = [];
        array.forEach(item => {
            const subGroups = item.get('subGroups');
            let type = item.get('type');
            if(type == 'line'){
                return;
            }
            let obj = {
                label: item.get('code'),
                value: type + '-' + item.get('id')
            };
            if(type == 'part' && !this.partIdNodes.length){
                this.partIdNodes.push(item.get('id'));
            }
            if(subGroups && type != showItem){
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
        let regionId = '',partId = '';
        const {onPartIdChange,onRegionIdChange} = this.props;
        if(value){
            value.forEach(item => {
                let values = item.split('-');
                if(values[0] == 'part'){
                    partId = values[1];
                    if(onPartIdChange){
                        onPartIdChange(values[1]);
                    }
                }
                if(values[0] == 'region'){
                    regionId = values[1];
                }
            });
            if(onRegionIdChange){
                onRegionIdChange(partId,regionId);
            }
        }
    }
}

export default reduxUtility.connectComponent({
    component: PartsSwitch,
    stateProps: [
        'groups',
        'lang'
    ],
    actionProps: [
        'listGroupsRequest'
    ]
});