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
            partId: ''
        }
    }

    render(){
        const {groups,shopId} = this.props;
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

        return(
            <Cascader options={nodes} style={{width:'200px'}} onChange={this.handleChange.bind(this)} allowClear={false}></Cascader >
        )
    }

    componentWillMount() {
        const {groups, listGroupsRequest} = this.props;
        if (!groups.count()) {
            listGroupsRequest();
        }
    }

    getShopsChildrens(array){
        if(!array){
            return;
        }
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

    handleChange(value,options){
        if(value){
            value.forEach(item => {
                let values = item.split('-');
                if(values[0] == 'part'){
                    this.setState({
                        partId: values[1]
                    });
                    if(this.props.onGetPartId){
                        this.props.onGetPartId(values[1]);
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
        'lang'
    ],
    actionProps: [
        'listGroupsRequest'
    ]
});