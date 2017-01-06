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
        const {partGroups,partId,regionId,appState,lang} = this.props;
        const {groups,parts} = partGroups || {};
        const isAdmin = webtopUtility.isAdminUser(appState);
        let nodes = [],partsInGroup = [];
        if(groups){
            groups.map(group => {
                const subItems = group.subItems;
                let groupObj = {
                    label: group.name,
                    value: 'group' + '-' + group.id
                };
                const children = [];
                subItems.forEach(item => {
                    partsInGroup.push(item.id);
                    if(!this.partIdNodes.length){
                        this.partIdNodes.push(item.id);
                    }
                    const {permission,name} = webtopUtility.getPartPermissionsByPartId(partGroups,item.id);
                    if(isAdmin || permission){
                        children.push({
                            label: name,
                            value: 'part' + '-' + item.id
                        });
                    }
                });
                if(children.length){
                    groupObj.children = children;
                }
                nodes.push(groupObj);
            });
        }
        if(parts){
            const noGroupObj = {
                label: lang.noGroup,
                value: 'no-group'
            };
            const partsOutGroup = [];
            parts.forEach(part => {
                const permissions = part.permissions;
                if(isAdmin || (permissions && permissions.length)){
                    if(partsInGroup.indexOf(part.id) == -1){
                        partsOutGroup.push({
                            label: part.name,
                            value: 'part' + '-' + part.id
                        });
                    }
                }
            });
            if(partsOutGroup.length){
                noGroupObj.children = partsOutGroup;
            }
            nodes.push(noGroupObj);
        }

        let defaultValue = this.settingDefaultValue(nodes,partId,regionId);
        return(
            <Cascader value={defaultValue} options={nodes} style={{width:'200px'}} changeOnSelect onChange={this.handleChange.bind(this)} allowClear={false}></Cascader >
        )
    }

    componentWillMount() {
        const {partGroups, listPartsRequest} = this.props;
        if (!partGroups) {
            listPartsRequest();
        }
    }

    componentDidUpdate(nextProps){
        const {partId,isInit,onPartIdChange} = nextProps;
        if(!partId && isInit){
            if(this.partIdNodes.length){
                if(onPartIdChange){
                    onPartIdChange(this.partIdNodes[0]);
                }
            }
        }
    }

    settingDefaultValue(nodes,partId,regionId){
        let parts = [];
        if(partId){
            const groupKey = this.getPartGroupInfo(partId);
            if(groupKey){
                parts.push(groupKey);
            }
            nodes.forEach(node => {
                let partNodes = node.children;
                if(partNodes && partNodes.length){
                    partNodes.forEach(part => {
                        if(part.value == ('part-' + partId)){
                            parts.push(part.value);
                        }
                    });
                }
            });
        }
        return parts;
    }

    getPartGroupInfo(partId){
        const {partGroups} = this.props;
        const {groups} = partGroups || {};
        let groupKey = 'no-group';
        if(groups){
            groups.forEach(group => {
                const subItems = group.subItems;
                if(subItems){
                    subItems.forEach(item => {
                        if(item.id == partId){
                            groupKey = 'group' + '-' + group.id;
                        }
                    });
                }
            });
        }
        return groupKey;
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
        'partGroups',
        'lang',
        'appState'
    ],
    actionProps: [
        'listPartsRequest'
    ]
});