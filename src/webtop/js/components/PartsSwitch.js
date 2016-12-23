/**
 * Created by Administrator on 2016/6/15.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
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
        const {groups,partId,regionId,appState,showItem} = this.props;
        const isAdmin = webtopUtility.isAdminUser(appState);
        let nodes = [];
        const loop = (groups) => {
            if (!groups || !groups.count()) {
                return null;
            }
            groups.map(group => {
                const subGroups = group.get('subGroups');
                let type = group.get('type');
                if(type == "part"){
                    const permissions = group.get('permissions');
                    if(isAdmin || (permissions && permissions.count())){
                        let partObj = {
                            label: group.get('code'),
                            value: type + '-' + group.get('id')
                        };
                        if(!this.partIdNodes.length){
                            this.partIdNodes.push(group.get('id'));
                        }
                        if(subGroups && type != showItem){
                            const children = [];
                            subGroups.forEach(item => {
                                children.push({
                                    label: item.get('code'),
                                    value: item.get('type') + '-' + item.get('id')
                                });
                            });
                            if(children.length){
                                partObj.children = children;
                            }
                        }
                        nodes.push(partObj);
                    }
                }else{
                    loop(subGroups);
                }
            });
        };

        loop(groups);

        let defaultValue = this.settingDefaultValue(nodes,partId,regionId);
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
        const {partId,isInit} = nextProps;
        if(!partId && isInit){
            if(this.partIdNodes.length){
                if(nextProps.onPartIdChange){
                    nextProps.onPartIdChange(this.partIdNodes[0]);
                }
            }
        }
    }

    settingDefaultValue(nodes,partId,regionId){
        let parts = [];
        if(partId){
            nodes.forEach(node => {
                let regionNodes = node.children;
                if(node.value == ('part-' + partId)){
                    parts.push(node.value);
                }
                if(regionNodes && regionNodes.length){
                    regionNodes.forEach(region => {
                        if(region.value == ('region-' + regionId)){
                            parts.push(region.value);
                        }
                    });
                }
            });
        }
        return parts;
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
                    if(onRegionIdChange){
                        onRegionIdChange(partId,regionId);
                    }
                }
            });
        }
    }
}

export default reduxUtility.connectComponent({
    component: PartsSwitch,
    stateProps: [
        'groups',
        'lang',
        'appState'
    ],
    actionProps: [
        'listGroupsRequest'
    ]
});