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
        const {partGroups,parts,partId,regionId,appState,lang} = this.props;
        const isAdmin = webtopUtility.isAdminUser(appState);
        let nodes = [],partsInGroup = [];
        if(partGroups){
            partGroups.map(group => {
                const subItems = group.get('subItems');
                let groupObj = {
                    label: group.get('name'),
                    value: 'group' + '-' + group.get('id')
                };
                const children = [];
                subItems.forEach(item => {
                    partsInGroup.push(item.get('id'));
                    if(!this.partIdNodes.length){
                        this.partIdNodes.push(item.get('id'));
                    }
                    const {permission,name} = webtopUtility.getPartPermissionsByPartId(parts,item.get('id'));
                    if(isAdmin || permission){
                        children.push({
                            label: name,
                            value: 'part' + '-' + item.get('id')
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
                const permissions = part.get('permissions');
                if(isAdmin || (permissions && permissions.count())){
                    if(partsInGroup.indexOf(part.get('id')) == -1){
                        partsOutGroup.push({
                            label: part.get('name'),
                            value: 'part' + '-' + part.get('id')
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
        const {partGroups,parts,listPartsRequest} = this.props;
        if (!partGroups || !partGroups.count() || !parts || !parts.count()) {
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
        let groupKey = 'no-group';
        if(partGroups){
            partGroups.forEach(group => {
                const subItems = group.get('subItems');
                if(subItems){
                    subItems.forEach(item => {
                        if(item.get('id') == partId){
                            groupKey = 'group' + '-' + group.get('id');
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
        'parts',
        'lang',
        'appState'
    ],
    actionProps: [
        'listPartsRequest'
    ]
});