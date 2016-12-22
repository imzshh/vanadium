/**
 * Created by idas on 2016/7/28.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Row, Tree, Input} from 'antd';
const TreeNode = Tree.TreeNode;

class FixtureTree extends Component {

    render(){
        const {stationGroups,stationId} = this.props;
        let selectedKey = '';
        if(stationId){
            selectedKey = 'productStation_' + stationId;
        }
        let nodes = [];
        const loop = (groups) => {
            if (!groups || !groups.count()) {
                return null;
            }
            groups.map(group => {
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
        if(!nodes.length){
            return null;
        }

        return (
            <Tree defaultExpandAll onSelect={this.handleSelectedTreeNode.bind(this)} selectedKeys={[selectedKey]}>
                {nodes}
            </Tree>
        )
    }

    componentWillMount(){
        const {stationGroups, listStationsRequest} = this.props;
        if (!stationGroups.count()) {
            listStationsRequest();
        }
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
            let key = type + '_' + item.get('id');
            let option = <TreeNode key={key} title={item.get('code')}></TreeNode>;
            if(subGroups){
                option = <TreeNode key={key} title={item.get('code')}>{this.getShopsChildrens(subGroups)}</TreeNode>;
            }
            list.push(option);
        });
        return list;
    }

    handleSelectedTreeNode(key){
        if(this.props.onSelect){
            this.props.onSelect(key);
        }
    }
}

export default reduxUtility.connectComponent({
    component: FixtureTree,
    stateProps: [
        'stationGroups',
        'lang'
    ],
    actionProps: [
        'listStationsRequest'
    ]
});