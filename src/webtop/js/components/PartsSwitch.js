/**
 * Created by Administrator on 2016/6/15.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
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
        const {plants, projects, parts, partId, appState, lang} = this.props;
        let nodes = [],partsInGroup = [];
        if(plants){
            plants.map(plant => {
                let plantObj = {
                    label: plant.get('name'),
                    value: 'plant-' + plant.get('id')
                };
                const plantChildren = [];
                projects && projects.forEach(project => {
                    if(project.get('plantId') != plant.get('id')){
                        return;
                    }
                    const projectChildren = [];
                    parts && parts.forEach(part => {
                        if(part.get('plantId') != plant.get('id') || part.get('projectId') != project.get('id')){
                            return;
                        }
                        partsInGroup.push(part.get('id'));
                        if(!this.partIdNodes.length){
                            this.partIdNodes.push(part.get('id'));
                        }
                        if(webtopUtility.hasPartPermission(appState,part)){
                            projectChildren.push({
                                label: part.get('name'),
                                value: 'part-' + part.get('id'),
                            });
                        }
                    });
                    plantChildren.push({
                        label: project.get('name'),
                        value: 'project-' + project.get('id'),
                        children: projectChildren
                    });
                });
                if(plantChildren.length){
                    plantObj.children = plantChildren;
                }
                nodes.push(plantObj);
            });
        }
        if(parts){
            const noGroupObj = {
                label: lang.noGroup,
                value: 'no-group'
            };
            const partsOutGroup = [];
            parts.forEach(part => {
                if(webtopUtility.hasPartPermission(appState,part)){
                    if(partsInGroup.indexOf(part.get('id')) == -1){
                        partsOutGroup.push({
                            label: part.get('name'),
                            value: 'part-' + part.get('id')
                        });
                    }
                }
            });
            if(partsOutGroup.length){
                noGroupObj.children = partsOutGroup;
            }
            nodes.push(noGroupObj);
        }

        let defaultValue = this.settingDefaultValue(partId);
        return(
            <Cascader value={defaultValue} options={nodes} style={{width:'200px'}} changeOnSelect onChange={this.handleChange.bind(this)} allowClear={false}></Cascader >
        )
    }

    componentDidUpdate(nextProps){
        const {partId,isInit,onPartIdChange} = nextProps;
        if(!partId && isInit){
            if(this.partIdNodes.length){
                if(onPartIdChange){
                    onPartChange({partId: this.partIdNodes[0]});
                }
            }
        }
    }

    settingDefaultValue(partId){
        const {parts} = this.props;
        let partKeys = [];
        const part = parts && parts.find(item => item.get('id') == partId);
        if(part){
            const plantId = part.get('plantId');
            const projectId = part.get('projectId');
            if(plantId && projectId){
                partKeys.push('plant-'+plantId);
                partKeys.push('project-'+projectId);
            }
            if(!plantId && !projectId){
                partKeys.push('no-group');
            }
            partKeys.push('part-'+partId);
        }
        return partKeys;
    }

    handleChange(value){
        let plantId = '',
            projectId = '',
            partId = '';
        const {onPartChange} = this.props;
        if(value){
            value.forEach(item => {
                let values = item.split('-');
                if(values[0] == 'plant'){
                    plantId = values[1];
                }
                if(values[0] == 'project'){
                    projectId = values[1];
                }
                if(values[0] == 'part'){
                    partId = values[1];
                }
            });
            onPartChange && onPartChange({plantId,projectId,partId});
        }
    }
}

export default reduxUtility.connectComponent({
    component: PartsSwitch,
    stateProps: [
        'partGroups',
        'parts',
        'plants',
        'projects',
        'lang',
        'appState'
    ],
    actionProps: [
        'listPartsRequest'
    ]
});