/**
 * Created by Administrator on 2016/6/14.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Row,Col,Card,Icon} from 'antd';
import {Link} from 'react-router';

class Launchpad extends Component {

    render(){
        const {groups} = this.props;

        let newList = [];
        let code = {};
        const loop = (groups,newList,code) => {
            if (!groups || !groups.count()) {
                return null;
            }
            groups.map(group => {
                let type = group.get('type');
                if(type == 'company'){
                    code.company = group.get('code');
                }
                if(type == 'plant'){
                    code.plant = group.get('code');
                }
                if (type == 'shop') {
                    let shopCode = code.company + '-' + code.plant + '-' + group.get('code');
                    let url = '/shops/' + group.get('id') + '/sixSigmaChart';
                    let liOption = <li key={group.get('id')}>
                        <Link to={url}>
                            <span className='v-launch-span'>{shopCode}</span>
                        </Link>
                    </li>;
                    newList.push(liOption);
                }
                const subGroups = group.get('subGroups');
                if(subGroups){
                    loop(subGroups,newList,code);
                }
            });
        };

        loop(groups,newList,code);

        return (
            <ul className='v-launch-list'>
                {newList}
            </ul>
        )
    }

    componentWillMount() {
        const {groups, listGroupsRequest} = this.props;
        if (!groups.count()) {
            listGroupsRequest();
        }
    }
}

export default reduxUtility.connectComponent({
    component: Launchpad,
    stateProps: [
        'groups'
    ],
    actionProps: [
        'listGroupsRequest'
    ]
});